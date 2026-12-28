import dns from 'node:dns/promises';

const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function cleanDomain(raw = '') {
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split('@')
    .pop() || '';
}

async function safeFetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'MS365-Help-Tools/2.0', Accept: 'application/json' },
      signal: controller.signal,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json, latencyMs: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupTenantByDomain(rawDomain) {
  const domain = cleanDomain(rawDomain);
  if (!DOMAIN_RE.test(domain)) {
    return { ok: false, error: 'Please enter a valid domain name (e.g., microsoft.com or contoso.com).' };
  }

  const oidcUrl = `https://login.microsoftonline.com/${encodeURIComponent(domain)}/v2.0/.well-known/openid-configuration`;
  const realmUrl = `https://login.microsoftonline.com/getuserrealm.srf?login=user@${encodeURIComponent(domain)}&json=1`;

  const [oidcRes, realmRes] = await Promise.all([
    safeFetchJson(oidcUrl).catch(() => ({ ok: false, status: 0, json: null, latencyMs: 0 })),
    safeFetchJson(realmUrl).catch(() => ({ ok: false, status: 0, json: null, latencyMs: 0 })),
  ]);

  const oidc = oidcRes.json;
  const realm = realmRes.json;

  const tenantMatch =
    (oidc?.issuer && String(oidc.issuer).match(UUID_RE)) ||
    (oidc?.token_endpoint && String(oidc.token_endpoint).match(UUID_RE));

  const tenantId = tenantMatch ? tenantMatch[0] : null;

  return {
    ok: Boolean(tenantId || realm),
    domain,
    tenantId,
    found: Boolean(tenantId),
    namespaceType: realm?.NameSpaceType || (tenantId ? 'Managed' : 'Unknown'),
    federationBrandName: realm?.FederationBrandName || null,
    cloudInstance: realm?.CloudInstanceName || oidc?.cloud_instance_name || 'microsoftonline.com',
    regionScope: oidc?.tenant_region_scope || 'Global',
    issuer: oidc?.issuer || null,
    authorizationEndpoint: oidc?.authorization_endpoint || null,
    tokenEndpoint: oidc?.token_endpoint || null,
    jwksUri: oidc?.jwks_uri || null,
    federationAuthUrl: realm?.AuthURL || null,
    latencyMs: Math.max(oidcRes.latencyMs || 0, realmRes.latencyMs || 0),
    checkedAt: new Date().toISOString(),
  };
}

export async function inspectClientAndPublicIp(req) {
  const xff = req.headers['x-forwarded-for'];
  const headerIp = Array.isArray(xff) ? xff[0] : String(xff || '').split(',')[0].trim();
  const socketIp = req.socket?.remoteAddress || '';

  let publicIp = null;
  let geo = null;

  try {
    const ipify = await safeFetchJson('https://api.ipify.org?format=json', 4500);
    if (ipify.ok && ipify.json?.ip) {
      publicIp = ipify.json.ip;
    }
  } catch {
    // ignore
  }

  if (publicIp) {
    try {
      const ipinfo = await safeFetchJson(`https://ipapi.co/${encodeURIComponent(publicIp)}/json/`, 4500);
      if (ipinfo.ok && ipinfo.json && !ipinfo.json.error) {
        geo = {
          city: ipinfo.json.city || null,
          region: ipinfo.json.region || null,
          country: ipinfo.json.country_name || ipinfo.json.country || null,
          org: ipinfo.json.org || null,
          asn: ipinfo.json.asn || null,
          timezone: ipinfo.json.timezone || null,
        };
      }
    } catch {
      // ignore
    }
  }

  const effectiveIp =
    headerIp && !headerIp.startsWith('127.') && headerIp !== '::1'
      ? headerIp
      : publicIp || socketIp || 'Unknown';

  const isIpv4 = /^\d+\.\d+\.\d+\.\d+$/.test(effectiveIp);
  const cidrSingle = isIpv4 ? `${effectiveIp}/32` : `${effectiveIp}/128`;
  const cidrSubnet = isIpv4 ? `${effectiveIp.split('.').slice(0, 3).join('.')}.0/24` : null;

  return {
    ok: true,
    detectedIp: effectiveIp,
    publicEgressIp: publicIp || effectiveIp,
    requestSourceIp: headerIp || socketIp || 'local',
    ipVersion: isIpv4 ? 'IPv4' : 'IPv6',
    entraNamedLocationCidr: cidrSingle,
    subnetCidr24: cidrSubnet,
    geo,
    userAgent: req.headers['user-agent'] || 'Unknown',
    acceptLanguage: req.headers['accept-language'] || 'en-US',
    checkedAt: new Date().toISOString(),
  };
}

export async function inspectDomainDns(rawDomain) {
  const domain = cleanDomain(rawDomain);
  if (!DOMAIN_RE.test(domain)) {
    return { ok: false, error: 'Please enter a valid domain name (e.g., microsoft.com).' };
  }

  const [aRecords, mxRecords, txtRecords, dmarcRecords, dkim1, dkim2, autodiscover] = await Promise.all([
    dns.resolve4(domain).catch(() => []),
    dns.resolveMx(domain).catch(() => []),
    dns.resolveTxt(domain).catch(() => []),
    dns.resolveTxt(`_dmarc.${domain}`).catch(() => []),
    dns.resolveCname(`selector1._domainkey.${domain}`).catch(() => []),
    dns.resolveCname(`selector2._domainkey.${domain}`).catch(() => []),
    dns.resolveCname(`autodiscover.${domain}`).catch(() => []),
  ]);

  const flatTxt = txtRecords.map((parts) => parts.join(''));
  const flatDmarc = dmarcRecords.map((parts) => parts.join(''));
  const spfRecord = flatTxt.find((t) => t.toLowerCase().startsWith('v=spf1')) || null;
  const dmarcRecord = flatDmarc.find((t) => t.toLowerCase().startsWith('v=dmarc1')) || null;
  const hasMsVerification = flatTxt.some((t) => t.toLowerCase().startsWith('ms='));
  const hasMicrosoftMx = mxRecords.some((m) => m.exchange.toLowerCase().includes('mail.protection.outlook.com'));
  const hasMicrosoftSpf = Boolean(spfRecord && spfRecord.toLowerCase().includes('spf.protection.outlook.com'));
  const hasDkim = dkim1.length > 0 || dkim2.length > 0;
  const hasDmarc = Boolean(dmarcRecord);

  const score =
    (hasMicrosoftMx ? 25 : mxRecords.length ? 15 : 0) +
    (hasMicrosoftSpf ? 25 : spfRecord ? 15 : 0) +
    (hasDkim ? 25 : 0) +
    (hasDmarc ? 25 : 0);

  return {
    ok: true,
    domain,
    score,
    checks: {
      hasMicrosoftMx,
      hasMicrosoftSpf,
      hasDkim,
      hasDmarc,
      hasMsVerification,
    },
    aRecords,
    mxRecords: mxRecords.sort((a, b) => a.priority - b.priority),
    spfRecord,
    dmarcRecord,
    dkimSelectors: {
      selector1: dkim1[0] || null,
      selector2: dkim2[0] || null,
    },
    autodiscoverTarget: autodiscover[0] || null,
    txtRecords: flatTxt.slice(0, 12),
    checkedAt: new Date().toISOString(),
  };
}

const ENDPOINTS_VERSION_URL =
  'https://endpoints.office.com/version/worldwide?clientrequestid=b10c5ed1-bad1-445f-b386-b919946339a7';
const ENDPOINTS_WORLDWIDE_URL =
  'https://endpoints.office.com/endpoints/worldwide?clientrequestid=b10c5ed1-bad1-445f-b386-b919946339a7';

let endpointsCache = {
  fetchedAt: 0,
  version: null,
  byArea: null,
};

async function fetchLiveMicrosoftEndpoints() {
  const fresh = Date.now() - endpointsCache.fetchedAt < 60 * 60 * 1000;
  if (fresh && endpointsCache.byArea) return endpointsCache;

  try {
    const [verRes, listRes] = await Promise.all([
      safeFetchJson(ENDPOINTS_VERSION_URL, 6000),
      safeFetchJson(ENDPOINTS_WORLDWIDE_URL, 8000),
    ]);

    const rawList = Array.isArray(listRes.json) ? listRes.json : [];
    const byArea = {};

    for (const entry of rawList) {
      const area = entry.serviceArea || 'Common';
      if (!byArea[area]) {
        byArea[area] = {
          area,
          displayName: entry.serviceAreaDisplayName || area,
          urls: new Set(),
          ips: new Set(),
          tcpPorts: new Set(),
          udpPorts: new Set(),
          optimizeUrls: new Set(),
          allowUrls: new Set(),
          defaultUrls: new Set(),
          expressRouteCount: 0,
        };
      }
      const bucket = byArea[area];
      (entry.urls || []).forEach((u) => {
        bucket.urls.add(u);
        if (entry.category === 'Optimize') bucket.optimizeUrls.add(u);
        else if (entry.category === 'Allow') bucket.allowUrls.add(u);
        else bucket.defaultUrls.add(u);
      });
      (entry.ips || []).forEach((ip) => bucket.ips.add(ip));
      if (entry.tcpPorts) {
        String(entry.tcpPorts)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((p) => bucket.tcpPorts.add(p));
      }
      if (entry.udpPorts) {
        String(entry.udpPorts)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((p) => bucket.udpPorts.add(p));
      }
      if (entry.expressRoute) bucket.expressRouteCount += 1;
    }

    const serialized = {};
    for (const [area, b] of Object.entries(byArea)) {
      serialized[area] = {
        area,
        displayName: b.displayName,
        urls: Array.from(b.urls),
        ips: Array.from(b.ips),
        tcpPorts: Array.from(b.tcpPorts).join(', '),
        udpPorts: Array.from(b.udpPorts).join(', '),
        optimizeUrls: Array.from(b.optimizeUrls),
        allowUrls: Array.from(b.allowUrls),
        defaultUrls: Array.from(b.defaultUrls),
        expressRouteCount: b.expressRouteCount,
      };
    }

    endpointsCache = {
      fetchedAt: Date.now(),
      version: verRes.json?.latest || null,
      byArea: serialized,
    };
  } catch {
    // Keep prior cache or null cleanly
  }

  return endpointsCache;
}

const MS_APP_SERVICE_SPECS = [
  {
    id: 'teams',
    name: 'Microsoft Teams',
    suiteRole: 'Real-Time Voice, HD Video, Screen Share & Channels',
    productKey: 'teams',
    category: 'Collaboration',
    serviceAreaKey: 'Skype',
    host: 'teams.microsoft.com',
    probeUrl: 'https://teams.microsoft.com/robots.txt',
    browserProbeUrl: 'https://teams.microsoft.com/robots.txt',
    learnSpec: {
      minMbps: 1.2,
      recommendedMbps: 4.0,
      bandwidthBreakdown: 'Peer Audio: 30-40 kbps | 720p HD Video: 1.2 Mbps | Group HD Video: 1.5-2.0 Mbps',
      maxLatencyMs: 100,
      maxJitterMs: 30,
      maxLossPct: 1.0,
      optimizationTier: 'Optimize',
      tcpPorts: '80, 443',
      udpPorts: '3478-3481 (STUN/Media)',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Prepare your organization network for Microsoft Teams',
      learnDocUrl: 'https://learn.microsoft.com/microsoftteams/prepare-network',
    },
    staticDomains: [
      'teams.microsoft.com',
      '*.teams.microsoft.com',
      'teams.cloud.microsoft',
      '*.lync.com',
      '*.skype.com',
      '*.sfbassets.com',
      '*.urlp.sfbassets.com',
    ],
    staticIps: ['13.107.64.0/18', '52.112.0.0/14', '52.122.0.0/15', '2603:1063::/38'],
    improveAdvice:
      'Allow UDP 3478-3481 outbound, bypass VPN tunneling & SSL decryption for Optimize media ranges, and apply QoS DSCP EF (46) audio / AF41 (34) video.',
    doNotAdvice:
      'Do NOT force Teams media through corporate HTTP proxies or inspect TLS on 13.107.64.0/18 — fallback to TCP 443 causes robotic voice and frozen video.',
  },
  {
    id: 'copilot',
    name: 'Microsoft 365 Copilot & AI',
    suiteRole: 'AI Chat, Word/Excel/Teams Grounding & WebSockets',
    productKey: 'copilot',
    category: 'AI & Copilot',
    serviceAreaKey: 'Common',
    host: 'copilot.microsoft.com',
    probeUrl: 'https://copilot.microsoft.com/robots.txt',
    browserProbeUrl: 'https://copilot.microsoft.com/robots.txt',
    learnSpec: {
      minMbps: 1.5,
      recommendedMbps: 5.0,
      bandwidthBreakdown: 'Streaming AI Tokens (wss://): ~0.5 Mbps | Doc + Web Grounding: 1.5-5.0 Mbps per user',
      maxLatencyMs: 150,
      maxJitterMs: 40,
      maxLossPct: 1.0,
      optimizationTier: 'Allow',
      tcpPorts: '443 (HTTPS + WebSocket wss://)',
      udpPorts: 'None required (443 QUIC optional)',
      sslInspectionPolicy: 'AVOID_INSPECTION',
      learnDocTitle: 'Microsoft 365 Copilot network requirements',
      learnDocUrl: 'https://learn.microsoft.com/copilot/microsoft-365/microsoft-365-copilot-requirements',
    },
    staticDomains: [
      'copilot.microsoft.com',
      '*.copilot.microsoft.com',
      '*.cloud.microsoft',
      'm365.cloud.microsoft',
      '*.bing.com',
      '*.bingapis.com',
      'graph.microsoft.com',
      'substrate.office.com',
    ],
    staticIps: ['13.107.6.152/31', '13.107.18.10/31', '52.108.0.0/14', '204.79.197.0/24'],
    improveAdvice:
      'Permit persistent WebSocket (wss://) connections to *.cloud.microsoft and copilot.microsoft.com without aggressive proxy idle timeouts, and allow *.bing.com for web grounding.',
    doNotAdvice:
      'Do NOT strip Upgrade/Connection WebSocket headers on proxies or apply strict SSL buffer inspection that delays AI token streaming.',
  },
  {
    id: 'exchange',
    name: 'Exchange Online & Outlook',
    suiteRole: 'Mail Flow, OWA, MAPI/HTTP & Autodiscover',
    productKey: 'exchange',
    category: 'Mail Flow',
    serviceAreaKey: 'Exchange',
    host: 'outlook.office365.com',
    probeUrl: 'https://outlook.office.com/robots.txt',
    browserProbeUrl: 'https://outlook.office.com/robots.txt',
    learnSpec: {
      minMbps: 0.5,
      recommendedMbps: 2.0,
      bandwidthBreakdown: 'Cached Mode Mail: 0.5 Mbps | Online Mode & Large Attachments / Migrations: 2.0+ Mbps',
      maxLatencyMs: 150,
      maxJitterMs: 50,
      maxLossPct: 1.5,
      optimizationTier: 'Optimize',
      tcpPorts: '80, 443',
      udpPorts: '443',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Microsoft 365 network connectivity principles',
      learnDocUrl: 'https://learn.microsoft.com/microsoft-365/enterprise/microsoft-365-network-connectivity-principles',
    },
    staticDomains: [
      'outlook.cloud.microsoft',
      'outlook.office.com',
      'outlook.office365.com',
      'autodiscover.*.com',
      'smtp.office365.com',
      '*.protection.outlook.com',
    ],
    staticIps: ['13.107.6.152/31', '40.96.0.0/13', '40.104.0.0/15', '52.96.0.0/14', '2603:1006::/36'],
    improveAdvice:
      'Enable local branch internet egress to the nearest Microsoft Service Front Door and exempt Optimize Exchange URLs from proxy authentication and SSL decryption.',
    doNotAdvice:
      'Do NOT hairpin MAPI/HTTP Outlook traffic through distant central HQ VPN data centers; long-lived Outlook connections choke central proxy session tables.',
  },
  {
    id: 'sharepoint',
    name: 'SharePoint Online & OneDrive',
    suiteRole: 'Document Co-Authoring, KFM Sync & Libraries',
    productKey: 'onedrive',
    category: 'Files & Storage',
    serviceAreaKey: 'SharePoint',
    host: 'sharepoint.com',
    probeUrl: 'https://www.onedrive.com/robots.txt',
    browserProbeUrl: 'https://www.onedrive.com/robots.txt',
    learnSpec: {
      minMbps: 2.0,
      recommendedMbps: 10.0,
      bandwidthBreakdown: 'Co-authoring & Web Views: 2.0 Mbps | Bulk OneDrive KFM Sync & CDN Transfers: 10+ Mbps',
      maxLatencyMs: 150,
      maxJitterMs: 50,
      maxLossPct: 1.0,
      optimizationTier: 'Optimize',
      tcpPorts: '80, 443',
      udpPorts: 'None',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Plan OneDrive sync bandwidth and SharePoint optimization',
      learnDocUrl: 'https://learn.microsoft.com/sharepoint/use-sync-client-bandwidth',
    },
    staticDomains: [
      '*.sharepoint.com',
      '*-my.sharepoint.com',
      '*-files.sharepoint.com',
      '*.onedrive.com',
      '*.svc.ms',
      '*.sharepointonline.com',
      'spoprod-a.akamaihd.net',
    ],
    staticIps: ['13.107.136.0/22', '40.108.128.0/17', '52.104.0.0/14', '2603:1061:1300::/40'],
    improveAdvice:
      'Route *.sharepoint.com directly over local SD-WAN egress and cap initial OneDrive KFM upload rates via Intune policy (UploadBandwidthLimit) only during busy hours if WAN saturates.',
    doNotAdvice:
      'Do NOT run SharePoint/OneDrive bulk sync through SSL decryptors or single-threaded proxies — proxy CPU saturates quickly on large media chunks.',
  },
  {
    id: 'entra',
    name: 'Microsoft Entra ID & SSO',
    suiteRole: 'OpenID Auth, Conditional Access, MFA & Hybrid Join',
    productKey: 'entra',
    category: 'Identity & SSO',
    serviceAreaKey: 'Common',
    host: 'login.microsoftonline.com',
    probeUrl: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
    browserProbeUrl: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
    learnSpec: {
      minMbps: 0.25,
      recommendedMbps: 1.0,
      bandwidthBreakdown: 'SAML/OIDC Auth & MFA Push: ~150 KB bursts | Low Latency availability is critical',
      maxLatencyMs: 150,
      maxJitterMs: 50,
      maxLossPct: 1.0,
      optimizationTier: 'Allow',
      tcpPorts: '80 (CRL), 443 (HTTPS)',
      udpPorts: 'None',
      sslInspectionPolicy: 'AVOID_INSPECTION',
      learnDocTitle: 'Microsoft 365 URLs and IP ranges (ID 56 & 59 Identity)',
      learnDocUrl: 'https://learn.microsoft.com/microsoft-365/enterprise/urls-and-ip-address-ranges',
    },
    staticDomains: [
      'login.microsoftonline.com',
      'login.microsoft.com',
      'login.windows.net',
      'aadcdn.msftauth.net',
      'aadcdn.msauth.net',
      'enterpriseregistration.windows.net',
      'device.login.microsoftonline.com',
    ],
    staticIps: ['20.190.128.0/18', '40.126.0.0/18', '2603:1006:2000::/48', '2603:1016:1400::/48'],
    improveAdvice:
      'Allow both TCP 443 and TCP 80 (for CRL/OCSP certificate validation) to ID 56/59 identity domains and add your trusted egress CIDR in Entra Named Locations.',
    doNotAdvice:
      'Do NOT inspect Hybrid Join endpoints (enterpriseregistration.windows.net) with MITM proxy certificates — client PRT & certificate auth will fail.',
  },
  {
    id: 'graph',
    name: 'Microsoft Graph & Power Platform',
    suiteRole: 'Unified REST APIs, Power Automate & Logic Apps',
    productKey: 'graph',
    category: 'APIs & Automation',
    serviceAreaKey: 'Common',
    host: 'graph.microsoft.com',
    probeUrl: 'https://graph.microsoft.com/v1.0/$metadata',
    browserProbeUrl: 'https://graph.microsoft.com/v1.0/$metadata',
    learnSpec: {
      minMbps: 1.0,
      recommendedMbps: 2.5,
      bandwidthBreakdown: 'JSON/OData Automation & Power Apps Payloads: 1.0-2.5 Mbps',
      maxLatencyMs: 200,
      maxJitterMs: 60,
      maxLossPct: 1.5,
      optimizationTier: 'Allow',
      tcpPorts: '443',
      udpPorts: 'None',
      sslInspectionPolicy: 'AVOID_INSPECTION',
      learnDocTitle: 'Microsoft Graph & Power Platform connectivity requirements',
      learnDocUrl: 'https://learn.microsoft.com/graph/overview',
    },
    staticDomains: [
      'graph.microsoft.com',
      'graph.windows.net',
      '*.powerapps.com',
      '*.flow.microsoft.com',
      '*.powerautomate.com',
      '*.service.signalr.net',
    ],
    staticIps: ['20.190.128.0/18', '13.107.213.0/24', '2603:1036:3000::/40'],
    improveAdvice:
      'Allow sustained TLS 1.2/1.3 connections and HTTP/2 multiplexing to graph.microsoft.com for PowerShell Graph SDK & Power Platform connectors.',
    doNotAdvice:
      'Do NOT block HTTP 401/403 API challenge responses or strip Authorization Bearer headers on reverse proxies.',
  },
  {
    id: 'intune',
    name: 'Microsoft Intune & Autopilot',
    suiteRole: 'Cloud MDM, Win32 App Delivery & Zero-Touch Provisioning',
    productKey: 'intune',
    category: 'Endpoint MDM',
    serviceAreaKey: null,
    host: 'manage.microsoft.com',
    probeUrl: 'https://portal.manage.microsoft.com',
    browserProbeUrl: 'https://portal.manage.microsoft.com',
    learnSpec: {
      minMbps: 5.0,
      recommendedMbps: 15.0,
      bandwidthBreakdown: 'Policy Check-in: 1 Mbps | Win32 App & Autopilot ESP Provisioning: 5-15+ Mbps',
      maxLatencyMs: 250,
      maxJitterMs: 60,
      maxLossPct: 2.0,
      optimizationTier: 'Allow',
      tcpPorts: '80, 443',
      udpPorts: '7680 (Delivery Optimization LAN)',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Network endpoints for Microsoft Intune',
      learnDocUrl: 'https://learn.microsoft.com/mem/intune/fundamentals/endpoints',
    },
    staticDomains: [
      '*.manage.microsoft.com',
      '*.dm.microsoft.com',
      'ztd.dds.microsoft.com',
      'cs.dds.microsoft.com',
      'intune.microsoft.com',
      '*.do.dsp.mp.microsoft.com',
      '*.delivery.mp.microsoft.com',
    ],
    staticIps: ['13.107.228.0/24', '52.175.0.0/16', '20.42.0.0/16'],
    improveAdvice:
      'Enable Microsoft Delivery Optimization (LAN peering TCP/UDP 7680) so Win32 apps & updates cache across branch PCs instead of downloading 10x over WAN.',
    doNotAdvice:
      'NEVER perform SSL/TLS inspection on *.manage.microsoft.com or Autopilot ztd.dds.microsoft.com — Intune explicitly rejects proxied/re-signed TLS certs.',
  },
  {
    id: 'w365',
    name: 'Windows 365 & Azure Virtual Desktop',
    suiteRole: 'Direct Stream Cloud PC, RemoteFX & RDP Shortpath',
    productKey: 'windows',
    category: 'Cloud PC & VDI',
    serviceAreaKey: null,
    host: 'windows365.microsoft.com',
    probeUrl: 'https://windows365.microsoft.com/robots.txt',
    browserProbeUrl: 'https://windows365.microsoft.com/robots.txt',
    learnSpec: {
      minMbps: 3.0,
      recommendedMbps: 15.0,
      bandwidthBreakdown: 'Light: 1.5 Mbps | Medium: 3.0 Mbps | Heavy: 5.0 Mbps | Power/4K Multi-Monitor: 15+ Mbps',
      maxLatencyMs: 150,
      maxJitterMs: 30,
      maxLossPct: 0.1,
      optimizationTier: 'Optimize',
      tcpPorts: '443',
      udpPorts: '3478 (STUN / RDP Shortpath)',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Windows 365 & AVD network bandwidth requirements',
      learnDocUrl: 'https://learn.microsoft.com/windows-365/enterprise/requirements-network',
    },
    staticDomains: [
      'windows365.microsoft.com',
      '*.wvd.microsoft.com',
      'rdweb.wvd.microsoft.com',
      'client.wvd.microsoft.com',
      'mrsglobalsteus2prod.blob.core.windows.net',
    ],
    staticIps: ['51.5.0.0/16', '20.202.0.0/16', '40.64.64.0/18'],
    improveAdvice:
      'Target < 150 ms RTT and < 0.1% packet loss; enable UDP RDP Shortpath (STUN 3478) and connect Cloud PCs directly from local internet breakout.',
    doNotAdvice:
      'Do NOT backhaul RDP / Direct Stream Cloud PC graphics over double VPN tunnels — latency > 200 ms makes typing and scrolling visibly lag.',
  },
  {
    id: 'defender',
    name: 'Microsoft Defender XDR & Sentinel',
    suiteRole: 'Endpoint EDR Telemetry, Cloud Protection & Security Portal',
    productKey: 'defender',
    category: 'Security & XDR',
    serviceAreaKey: null,
    host: 'security.microsoft.com',
    probeUrl: 'https://security.microsoft.com',
    browserProbeUrl: 'https://security.microsoft.com',
    learnSpec: {
      minMbps: 1.5,
      recommendedMbps: 3.0,
      bandwidthBreakdown: 'EDR Events & Live Response: 0.5-1.5 Mbps | Threat Intelligence & Def Updates: 3.0 Mbps',
      maxLatencyMs: 250,
      maxJitterMs: 60,
      maxLossPct: 2.0,
      optimizationTier: 'Allow',
      tcpPorts: '80 (CRL), 443',
      udpPorts: 'None',
      sslInspectionPolicy: 'MUST_BYPASS',
      learnDocTitle: 'Microsoft Defender for Endpoint streamlined connectivity URLs',
      learnDocUrl: 'https://learn.microsoft.com/defender-endpoint/streamlined-connectivity-urls',
    },
    staticDomains: [
      'security.microsoft.com',
      '*.security.microsoft.com',
      '*.endpoint.security.microsoft.com',
      '*.ods.opinsights.azure.com',
      '*.oms.opinsights.azure.com',
      'crl.microsoft.com',
      'ctldl.windowsupdate.com',
    ],
    staticIps: ['20.198.118.0/24', '20.42.65.0/24', '52.168.112.0/20'],
    improveAdvice:
      'Use Microsoft Defender streamlined connectivity URLs (endpoint.security.microsoft.com) and allow TCP 80 for crl.microsoft.com certificate checks.',
    doNotAdvice:
      'Do NOT decrypt Defender EDR sensor telemetry (*.endpoint.security.microsoft.com) — sensor pinned certs will drop telemetry to Security Center.',
  },
  {
    id: 'azure',
    name: 'Azure Portal, ARM & Microsoft Learn',
    suiteRole: 'Control Plane Management, Storage CDN & Docs Catalog',
    productKey: 'azure',
    category: 'Azure Cloud',
    serviceAreaKey: null,
    host: 'portal.azure.com',
    probeUrl: 'https://azure.microsoft.com/robots.txt',
    browserProbeUrl: 'https://azure.microsoft.com/robots.txt',
    learnSpec: {
      minMbps: 3.0,
      recommendedMbps: 10.0,
      bandwidthBreakdown: 'ARM REST & Portal SPA: 3.0 Mbps | Learn Video, Labs & SDK Downloads: 10+ Mbps',
      maxLatencyMs: 200,
      maxJitterMs: 50,
      maxLossPct: 1.5,
      optimizationTier: 'Default',
      tcpPorts: '443',
      udpPorts: 'None',
      sslInspectionPolicy: 'STANDARD_INSPECTION_OK',
      learnDocTitle: 'Azure Portal URLs & firewall allowlist requirements',
      learnDocUrl: 'https://learn.microsoft.com/azure/azure-portal/azure-portal-safelist-urls',
    },
    staticDomains: [
      'portal.azure.com',
      'management.azure.com',
      '*.portal.azure.net',
      '*.hosting.portal.azure.net',
      'learn.microsoft.com',
      '*.blob.core.windows.net',
      'azurestatuscdn.azureedge.net',
    ],
    staticIps: ['150.171.84.0/24', '20.49.0.0/16', '13.107.246.0/24'],
    improveAdvice:
      'Permit *.hosting.portal.azure.net and management.azure.com over HTTP/2 so Azure blades and Cloud Shell load concurrently without browser connection stalling.',
    doNotAdvice:
      'Standard TLS inspection on portal UI blades is safe if enterprise root CAs are installed, unlike pinned Intune/Teams media traffic.',
  },
];

export async function runMicrosoftNetworkTest() {
  const [liveEpData, probeResults] = await Promise.all([
    fetchLiveMicrosoftEndpoints(),
    Promise.all(
      MS_APP_SERVICE_SPECS.map(async (appSpec) => {
        let resolvedIp = null;
        const dnsStart = Date.now();
        try {
          const looked = await dns.lookup(appSpec.host);
          resolvedIp = looked.address;
        } catch {
          resolvedIp = null;
        }
        const dnsMs = Date.now() - dnsStart;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const httpStart = Date.now();
        try {
          const res = await fetch(appSpec.probeUrl, {
            method: 'GET',
            redirect: 'manual',
            headers: {
              'User-Agent': 'ms365-help-NetworkAdvisor/3.0',
              Accept: 'application/json,text/html,*/*',
            },
            signal: controller.signal,
          });
          // Drain/cancel body immediately so we measure TTFB cleanly rather than full HTML size
          try {
            await res.body?.cancel();
          } catch {
            // ignore
          }
          const latencyMs = Date.now() - httpStart;
          const reachable = res.status > 0 && res.status < 500;
          const statusNote =
            res.status >= 200 && res.status < 300
              ? 'Healthy HTTPS 200'
              : res.status >= 300 && res.status < 400
              ? `Redirect Edge (${res.status})`
              : res.status === 401 || res.status === 403
              ? `Auth Gate (${res.status} OK)`
              : `HTTP ${res.status}`;

          return {
            appSpec,
            resolvedIp,
            dnsMs,
            httpStatus: res.status,
            statusNote,
            latencyMs,
            reachable,
          };
        } catch (err) {
          return {
            appSpec,
            resolvedIp,
            dnsMs,
            httpStatus: 0,
            statusNote: 'Timeout / Blocked',
            latencyMs: Date.now() - httpStart,
            reachable: false,
            error: err.message,
          };
        } finally {
          clearTimeout(timer);
        }
      })
    ),
  ]);

  const byArea = liveEpData.byArea || {};
  const services = probeResults.map((p) => {
    const { appSpec, ...probe } = p;
    const areaLive = appSpec.serviceAreaKey ? byArea[appSpec.serviceAreaKey] : null;
    const mergedDomains = Array.from(
      new Set([
        ...appSpec.staticDomains,
        ...(areaLive?.urls || []).slice(0, 18),
      ])
    );
    const mergedIps = Array.from(
      new Set([
        ...appSpec.staticIps,
        ...(areaLive?.ips || []).slice(0, 12),
      ])
    );

    const quality = !probe.reachable
      ? 'Blocked'
      : probe.latencyMs <= appSpec.learnSpec.maxLatencyMs
      ? 'Optimal'
      : probe.latencyMs <= appSpec.learnSpec.maxLatencyMs * 2.2
      ? 'Elevated'
      : 'Degraded';

    return {
      id: appSpec.id,
      name: appSpec.name,
      suiteRole: appSpec.suiteRole,
      productKey: appSpec.productKey,
      category: appSpec.category,
      host: appSpec.host,
      browserProbeUrl: appSpec.browserProbeUrl,
      resolvedIp: probe.resolvedIp,
      dnsMs: probe.dnsMs,
      httpStatus: probe.httpStatus,
      statusNote: probe.statusNote,
      latencyMs: probe.latencyMs,
      reachable: probe.reachable,
      quality,
      error: probe.error,
      learnSpec: appSpec.learnSpec,
      allowedDomains: mergedDomains,
      liveAreaDomainCount: areaLive?.urls?.length || appSpec.staticDomains.length,
      ipRanges: mergedIps,
      liveAreaIpCount: areaLive?.ips?.length || appSpec.staticIps.length,
      improveAdvice: appSpec.improveAdvice,
      doNotAdvice: appSpec.doNotAdvice,
    };
  });

  const reachableCount = services.filter((r) => r.reachable).length;
  const avgLatencyMs = Math.round(
    services.filter((r) => r.reachable).reduce((acc, r) => acc + r.latencyMs, 0) /
      Math.max(1, reachableCount)
  );

  return {
    ok: true,
    reachableCount,
    totalCount: services.length,
    avgLatencyMs,
    endpointsVersion: liveEpData.version || 'Worldwide Live',
    services,
    endpoints: services,
    testedAt: new Date().toISOString(),
  };
}

export function generateBandwidthPayloadBuffer(kbRaw = 512) {
  const kb = Math.max(64, Math.min(2048, Number(kbRaw) || 512));
  const bytes = kb * 1024;
  const buf = Buffer.allocUnsafe(bytes);
  // Deterministic non-repeating pattern so intermediaries cannot compress easily
  let x = 0x9e3779b9;
  for (let i = 0; i < bytes; i += 4) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    if (i + 4 <= bytes) buf.writeUInt32LE(x >>> 0, i);
  }
  return buf;
}

const CHAT_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'is', 'are', 'was', 'were', 'be', 'been',
  'do', 'does', 'did', 'can', 'could', 'would', 'should', 'will', 'with', 'from', 'that', 'this', 'these', 'those',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'my', 'your', 'our', 'their', 'me', 'you', 'we', 'it',
  'i', 'all', 'any', 'some', 'use', 'using', 'get', 'set', 'fix', 'help', 'show', 'list', 'find', 'check', 'need',
  'want', 'make', 'tell', 'give', 'about', 'best', 'way', 'please', 'microsoft', 'ms365', 'm365', '365', 'azure',
  'cloud', 'learn', 'article', 'articles', 'service', 'services', 'app', 'apps',
]);

function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreFieldMatch(text = '', keywords = [], exactBoostTerms = []) {
  if (!text || !keywords.length) return 0;
  const lower = String(text).toLowerCase();
  let score = 0;
  for (const tok of keywords) {
    if (tok.length <= 3) {
      const rx = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(tok)}(?:$|[^a-z0-9])`, 'i');
      if (rx.test(lower)) score += 3;
    } else {
      const wordRx = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(tok)}(?:$|[^a-z0-9])`, 'i');
      if (wordRx.test(lower)) score += 4;
      else if (lower.includes(tok)) score += 1.5;
    }
  }
  for (const term of exactBoostTerms) {
    if (term && lower.includes(term.toLowerCase())) score += 5;
  }
  return score;
}

const CHAT_QUICK_ERRORS = [
  {
    code: 'AADSTS50076',
    title: 'MFA required by Conditional Access',
    fix: 'Conditional Access requires an interactive MFA claim. Re-authenticate interactively (Connect-MgGraph / MSAL) or switch daemon scripts from ROPC passwords to Certificate / Managed Identity.',
    cmd: 'Get-MgAuditLogSignIn -Filter "status/errorCode eq 50076" -Top 5 | Select-Object CreatedDateTime,UserPrincipalName,AppDisplayName',
  },
  {
    code: 'AADSTS700016',
    title: 'Application ID not found in tenant directory',
    fix: 'The App ClientId has no Service Principal in the target tenant. Verify Tenant ID + Client ID in Entra App Registrations and grant Admin Consent for multi-tenant apps.',
    cmd: 'Get-MgServicePrincipal -Filter "appId eq \'<CLIENT_ID>\'"',
  },
  {
    code: 'AADSTS50126',
    title: 'Invalid username/password or stale token',
    fix: 'Check Hybrid AD Connect Password Hash Sync status, clear Windows Credential Manager stale tokens, and verify user lockouts.',
    cmd: 'Get-MgUser -UserId "user@domain.com" -Property DisplayName,AccountEnabled,LastPasswordChangeDateTime',
  },
  {
    code: 'AADSTS53003',
    title: 'Blocked by Conditional Access policy',
    fix: 'Inspect the Conditional Access tab on the failing Entra Sign-in log entry to identify whether Compliant Device, Approved App, Named Location, or Risk policy triggered the block.',
    cmd: 'Get-MgAuditLogSignIn -Filter "status/errorCode eq 53003" -Top 5 | Select-Object CreatedDateTime,UserPrincipalName,ConditionalAccessStatus',
  },
  {
    code: '0x80180014',
    title: 'Intune Windows MDM enrollment disabled or device limit hit',
    fix: 'Verify MDM User Scope in Entra Mobility (Microsoft Intune) is set to All/Group, confirm user has an active Intune license, and check Device Limit Restrictions.',
    cmd: 'Get-MgDeviceManagementManagedDevice -Filter "userPrincipalName eq \'user@domain.com\'" | Select-Object DeviceName,OperatingSystem,ComplianceState',
  },
  {
    code: '550 5.7.1',
    title: 'Exchange Online relay / SPF-DKIM-DMARC rejection',
    fix: 'Verify MX, SPF (`include:spf.protection.outlook.com`), 2048-bit DKIM CNAMEs (`selector1`/`selector2`), and check Defender Restricted Entities for compromise blocks.',
    cmd: 'Get-DkimSigningConfig | Select-Object Domain,Enabled,Status',
  },
];

export function answerMicrosoftChatQuery(rawQuery = '', snapshot = {}) {
  const q = String(rawQuery || '').trim();
  const ql = q.toLowerCase();
  if (!ql) {
    return {
      ok: true,
      intent: 'greeting',
      summary:
        'Ask me about Microsoft error codes (AADSTS50076, 0x80180014), Teams/M365 network ports & Learn bandwidth, tenant DNS (SPF/DKIM/DMARC), M365 license plans (Business Premium/E3/E5/Copilot), certifications (AZ-305/MS-102), or live service health.',
      recommendedSection: 'overview',
      matches: [],
      commands: [],
      checkedAt: new Date().toISOString(),
    };
  }

  const rawTokens = ql.split(/[^a-z0-9.\-_+]+/).filter(Boolean);
  const meaningfulTokens = rawTokens.filter((t) => t.length >= 2 && !CHAT_STOP_WORDS.has(t));
  const keywords = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens.filter((t) => t.length >= 3);

  const isErrorCode = /\b(aadsts\d+|caa\d+|0x8[0-9a-f]{4,}|550[\s._-]*5\.|451[\s._-]*4\.|554[\s._-]*5\.|error[\s_-]*code)\b/i.test(ql)
    || /\b(mfa fail|login fail|sign-?in error|bounce|cannot enroll)\b/i.test(ql);
  const isNetworkBandwidth = /\b(bandwidth|mbps|kbps|udp|tcp|port|ports|firewall|proxy|ssl|tls|breakout|optimize|domain|domains|latency|jitter|packet|network[\s_-]*test|vpn|shortpath|allowlist|whitelist)\b/i.test(ql);
  const isOutageHealth = /\b(outage|outages|incident|incidents|degradation|advisory|advisories|down|disruption|service[\s_-]*health)\b/i.test(ql)
    || (/\b(health|eta|status)\b/i.test(ql) && !isNetworkBandwidth && !isErrorCode);
  const isDeprecation = /\b(deprecat|retir|eos|end[\s_-]*of[\s_-]*support|msol|azuread|basic[\s_-]*auth|webhook|legacy[\s_-]*cmdlet|migrat.*cmdlet)\b/i.test(ql);
  const isTenantDns = /\b(tenant[\s_-]*id|whatismytenantid|myip|named[\s_-]*location|spf|dkim|dmarc|mx[\s_-]*record|custom[\s_-]*domain|hardening|setup.*tenant|onboard|break[\s_-]*glass)\b/i.test(ql);
  const isLicenseStore = /\b(licen[cs]e|licen[cs]ing|sku|skus|business[\s_-]*(basic|standard|premium)|e3|e5|intune[\s_-]*suite|teams[\s_-]*phone|pricing|price|cost|seat|seats|plan|plans|copilot.*(price|add|cost|need|base))\b/i.test(ql);
  const isCertAcademy = /\b(cert|certification|certifications|az-\d+|ms-\d+|sc-\d+|ai-\d+|dp-\d+|pl-\d+|md-\d+|3d[\s_-]*academy|study|exam|prerequisite|roadmap)\b/i.test(ql);
  const isJobs = /\b(job|jobs|career|careers|hiring|opening|openings|24h)\b/i.test(ql);
  const isNews = /\b(news|linkedin|blog|announcement|ignite)\b/i.test(ql);

  const codeMatches = [];
  const exactErrCode = ql.match(/\b(aadsts\d+|0x8[0-9a-f]{4,}|550\s*5\.7\.1)\b/i)?.[1]?.replace(/\s+/g, ' ');
  for (const err of CHAT_QUICK_ERRORS) {
    if (
      (exactErrCode && err.code.toLowerCase() === exactErrCode.toLowerCase()) ||
      scoreFieldMatch(`${err.code} ${err.title} ${err.fix}`, keywords) >= 6
    ) {
      codeMatches.push(err);
    }
  }

  const serviceHits = MS_APP_SERVICE_SPECS.map((app) => {
    const aliasBoost = [];
    if (/\bteams\b/i.test(ql) && app.id === 'teams') aliasBoost.push('teams');
    if (/\b(exchange|exo|outlook|smtp|mail)\b/i.test(ql) && /exchange/i.test(app.name)) aliasBoost.push('exchange');
    if (/\b(sharepoint|onedrive)\b/i.test(ql) && /sharepoint/i.test(app.name)) aliasBoost.push('sharepoint');
    if (/\b(intune|autopilot|mdm)\b/i.test(ql) && /intune/i.test(app.name)) aliasBoost.push('intune');
    if (/\b(entra|signin|sso|auth|oidc)\b/i.test(ql) && /entra/i.test(app.name)) aliasBoost.push('entra');
    if (/\bcopilot\b/i.test(ql) && /copilot/i.test(app.name)) aliasBoost.push('copilot');
    return {
      item: app,
      s: scoreFieldMatch(
        `${app.name} ${app.suiteRole} ${(app.staticDomains || []).join(' ')} ${app.improveAdvice}`,
        keywords,
        aliasBoost
      ),
    };
  })
    .filter((x) => x.s > 0 || (isNetworkBandwidth && /all|every|minimum|m365|core/i.test(ql)))
    .sort((a, b) => b.s - a.s)
    .slice(0, isNetworkBandwidth ? 4 : 2);

  const healthHits = (snapshot.health || [])
    .map((h) => ({ item: h, s: scoreFieldMatch(`${h.service} ${h.title} ${h.simpleExplanation} ${h.id}`, keywords) }))
    .filter((x) => (isOutageHealth ? (x.s > 0 || x.item.kind !== 'healthy') : x.s >= 8))
    .sort((a, b) => {
      if (b.s !== a.s) return b.s - a.s;
      return (a.item.kind === 'healthy' ? 1 : 0) - (b.item.kind === 'healthy' ? 1 : 0);
    })
    .slice(0, 3);

  const deprecationHits = (snapshot.deprecations || [])
    .map((d) => ({ item: d, s: scoreFieldMatch(`${d.title} ${d.deprecatedCommand} ${d.replacementCommand} ${d.category}`, keywords) }))
    .filter((x) => (isDeprecation ? x.s >= 3 : x.s >= 8))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

  const articleHits = (snapshot.tenantArticles || snapshot.learn?.articles || [])
    .map((a) => ({ item: a, s: scoreFieldMatch(`${a.title} ${a.summary} ${a.category || ''} ${(a.products || []).join(' ')}`, keywords) }))
    .filter((x) => x.s >= 4)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

  const newsHits = (snapshot.news || [])
    .map((n) => ({ item: n, s: scoreFieldMatch(`${n.title} ${n.summary} ${n.category} ${n.source}`, keywords) }))
    .filter((x) => (isNews ? (x.s > 0 || /linkedin|ai|copilot/i.test(`${x.item.source} ${x.item.category}`)) : x.s >= 7))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

  const jobHits = (snapshot.jobs?.items || [])
    .map((j) => ({ item: j, s: scoreFieldMatch(`${j.title} ${j.department} ${j.location} ${(j.certMatch || []).join(' ')}`, keywords) }))
    .filter((x) => (isJobs ? x.s >= 0 : x.s >= 8))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

  let intent = 'general';
  let recommendedSection = 'overview';
  let summary = '';
  const matches = [];
  const commands = [];

  if (codeMatches.length > 0 || isErrorCode) {
    intent = 'errorCode';
    recommendedSection = 'health';
    const top = codeMatches[0];
    summary = top
      ? `${top.code} (${top.title}): ${top.fix}`
      : 'Check exact Microsoft error codes (AADSTS*, 0x8018*, 550 5.7.1) in the Service Health & Error Decoder tab to see root causes and step-by-step PowerShell fixes.';
    for (const c of codeMatches.slice(0, 3)) {
      matches.push({
        type: 'Error Code Fix',
        title: `${c.code} — ${c.title}`,
        detail: c.fix,
        section: 'health',
      });
      if (c.cmd) commands.push(c.cmd);
    }
  } else if (isNetworkBandwidth && serviceHits.length > 0) {
    intent = 'networkBandwidth';
    recommendedSection = 'tools';
    const primary = serviceHits[0].item;
    const fmtPorts = (p) => (Array.isArray(p) ? p.join(', ') : String(p || '').trim());
    const udpText = fmtPorts(primary.learnSpec.udpPorts);
    const tcpText = fmtPorts(primary.learnSpec.tcpPorts);
    const portsList = [
      udpText ? `UDP ${udpText}` : '',
      tcpText ? `TCP ${tcpText}` : '',
    ].filter(Boolean).join(' & ');
    summary = `${primary.name}: Microsoft Learn recommends ${primary.learnSpec.minMbps}–${primary.learnSpec.recommendedMbps} Mbps per user (${primary.learnSpec.bandwidthBreakdown}), latency <${primary.learnSpec.maxLatencyMs}ms, jitter <${primary.learnSpec.maxJitterMs}ms. Allow ${portsList || 'TCP 443'} to ${primary.staticDomains.slice(0, 3).join(', ')} — ${primary.improveAdvice}`;
    for (const { item } of serviceHits) {
      matches.push({
        type: 'Learn Network & Bandwidth Spec',
        title: `${item.name} (${item.learnSpec.minMbps}–${item.learnSpec.recommendedMbps} Mbps/user, <${item.learnSpec.maxLatencyMs}ms)`,
        detail: `${item.learnSpec.bandwidthBreakdown} • UDP: ${fmtPorts(item.learnSpec.udpPorts) || 'None'} • TCP: ${fmtPorts(item.learnSpec.tcpPorts) || '443'} • Bypass SSL inspection: ${item.learnSpec.sslInspectionPolicy}. ${item.improveAdvice}`,
        section: 'tools',
        url: item.learnSpec.learnDocUrl,
      });
    }
    if (primary.host) {
      commands.push(`Test-NetConnection -ComputerName "${primary.host}" -Port 443`);
    }
  } else if (isOutageHealth) {
    intent = 'outageHealth';
    recommendedSection = 'health';
    const activeCount = (snapshot.health || []).filter((h) => h.kind !== 'healthy').length;
    const top = healthHits[0]?.item;
    summary = top
      ? `Currently tracking ${activeCount} active advisory/degradation items. Top match (${top.id} — ${top.service}): ${top.simpleExplanation} Next ETA: ${top.etaNextUpdate}.`
      : 'All tracked Microsoft 365 & Azure endpoints in the live snapshot are operating normally.';
    for (const { item } of healthHits) {
      matches.push({
        type: 'Service Health',
        title: `${item.id}: ${item.service} — ${item.title}`,
        detail: `${item.simpleExplanation} (ETA: ${item.etaNextUpdate})`,
        section: 'health',
        url: item.url,
      });
      if (item.diagnosticCmd) commands.push(item.diagnosticCmd);
    }
  } else if (isDeprecation) {
    intent = 'deprecation';
    recommendedSection = 'roadmap';
    const top = deprecationHits[0]?.item;
    summary = top
      ? `${top.title} (${top.status} — ${top.deadline}): ${top.simpleExplanation} Replace \`${top.deprecatedCommand}\` with \`${top.replacementCommand}\`.`
      : 'Microsoft retired MSOnline (`MSOL`), AzureAD PowerShell, and Exchange Basic Auth in favor of Microsoft Graph PowerShell (`Connect-MgGraph`) and EXO v3 REST (`Connect-ExchangeOnline`).';
    for (const { item } of deprecationHits) {
      matches.push({
        type: 'Deprecated CLI Migration',
        title: `${item.title} (${item.deadline})`,
        detail: `Replace: ${item.deprecatedCommand}  -->  Use: ${item.replacementCommand}`,
        section: 'roadmap',
        url: item.learnUrl,
      });
      if (item.replacementCommand) commands.push(item.replacementCommand);
    }
  } else if (isTenantDns) {
    intent = 'tenantDns';
    recommendedSection = /\b(tenant[\s_-]*id|whatismy|myip|jwt)\b/i.test(ql) ? 'tools' : 'tenant';
    summary =
      'For clean Microsoft 365 tenant DNS & security: publish TXT verification, configure SPF (`v=spf1 include:spf.protection.outlook.com -all`), enable 2048-bit DKIM CNAMEs (`selector1`/`selector2`), enforce DMARC (`p=quarantine`/`reject`), create 2 cloud-only Break-Glass accounts, and block Legacy Auth in Conditional Access.';
    commands.push('Connect-ExchangeOnline; Get-DkimSigningConfig | Select-Object Domain,Enabled,Status');
    for (const { item } of articleHits.slice(0, 2)) {
      matches.push({
        type: 'Tenant Setup Guide',
        title: item.title,
        detail: item.summary,
        section: 'tenant',
        url: item.url,
      });
    }
  } else if (isLicenseStore) {
    intent = 'licensing';
    recommendedSection = 'store';
    summary =
      'Microsoft 365 Business Premium ($22/user/mo, max 300 seats) bundles Desktop Office + Entra ID P1 + Intune MDM + Defender for Business. Over 300 seats or enterprise compliance/VDI rights requires E3 ($36/mo) or E5 ($57/mo). Microsoft 365 Copilot ($30/user/mo) requires an eligible Business Standard, Business Premium, E3, or E5 base license.';
    matches.push({
      type: 'License Comparison',
      title: 'Business Premium vs Enterprise E3 / E5 & Copilot Eligibility',
      detail: 'Compare features side-by-side and estimate seat costs inside our Software & Cloud License Store.',
      section: 'store',
    });
  } else if (isCertAcademy) {
    intent = 'certifications';
    recommendedSection = 'academy';
    summary =
      'Recommended certification order: start with AZ-900 / MS-900 / SC-900 Fundamentals, then Associate (AZ-104 Azure Admin, MD-102 Endpoint, SC-300 Identity, AZ-500 Security), then Expert: AZ-305 requires active AZ-104; MS-102 requires MD-102, MS-700, MS-203, SC-300, or SC-401; SC-100 requires AZ-500, SC-200, SC-300, or MS-500.';
    matches.push({
      type: '3D Solutions Academy',
      title: 'Interactive 3D Labs, Role Roadmaps & Exam Simulator',
      detail: 'Study every Azure, Entra, Intune, Copilot & Security concept visually in 3D inside the 3D Academy.',
      section: 'academy',
    });
  } else if (isJobs) {
    intent = 'jobs';
    recommendedSection = 'jobs';
    summary = `Tracking ${snapshot.jobs?.last24hCount || jobHits.length} fresh Microsoft openings from the last 24 hours across Cloud Architecture, AI, Security, and M365 Engineering.`;
    for (const { item } of jobHits) {
      matches.push({
        type: '24h Microsoft Job',
        title: `${item.title} (${item.location})`,
        detail: `${item.department} • ${item.workMode}`,
        section: 'jobs',
        url: item.url,
      });
    }
  } else if (isNews) {
    intent = 'news';
    recommendedSection = 'news';
    summary = newsHits[0]?.item
      ? `Latest Microsoft & LinkedIn AI briefing: ${newsHits[0].item.title} — ${newsHits[0].item.summary}`
      : 'Browse deduplicated official Microsoft blogs and LinkedIn AI updates inside the Newsroom.';
    for (const { item } of newsHits) {
      matches.push({
        type: item.category || 'Microsoft News',
        title: item.title,
        detail: `${item.source}: ${item.summary}`,
        section: 'news',
        url: item.url,
      });
    }
  } else {
    // Keyword search across Tenant Articles, Learn Services, News
    for (const { item } of serviceHits) {
      matches.push({
        type: 'Learn Network Spec',
        title: `${item.name} (${item.learnSpec.minMbps}–${item.learnSpec.recommendedMbps} Mbps)`,
        detail: item.improveAdvice,
        section: 'tools',
        url: item.learnSpec.learnDocUrl,
      });
    }
    for (const { item } of articleHits) {
      matches.push({
        type: 'Microsoft Learn Guide',
        title: item.title,
        detail: item.summary,
        section: 'tenant',
        url: item.url,
      });
    }
    for (const { item } of newsHits.slice(0, 2)) {
      matches.push({
        type: item.category || 'Microsoft News',
        title: item.title,
        detail: `${item.source}: ${item.summary}`,
        section: 'news',
        url: item.url,
      });
    }
    recommendedSection = matches[0]?.section || 'overview';
    summary = matches.length
      ? `${matches[0].title}: ${matches[0].detail}`
      : 'I could not find an exact match for that phrasing. Try asking about an error code (e.g. AADSTS50076), Teams/M365 bandwidth & UDP ports, Business Premium vs E3/E5 licensing, AZ-305/MS-102 prerequisites, deprecated MSOnline cmdlets, or tenant DNS setup.';
  }

  return {
    ok: true,
    intent,
    summary,
    recommendedSection,
    matches: matches.slice(0, 5),
    commands: [...new Set(commands)].slice(0, 2),
    checkedAt: new Date().toISOString(),
  };
}
