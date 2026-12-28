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

const MS_ENDPOINTS = [
  { id: 'entra', name: 'Microsoft Entra ID Auth', host: 'login.microsoftonline.com', url: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration', category: 'Identity' },
  { id: 'graph', name: 'Microsoft Graph API', host: 'graph.microsoft.com', url: 'https://graph.microsoft.com/v1.0/$metadata', category: 'APIs & Automation' },
  { id: 'exchange', name: 'Exchange Online Edge', host: 'outlook.office365.com', url: 'https://outlook.office365.com/autodiscover/autodiscover.json', category: 'Mail Flow' },
  { id: 'teams', name: 'Microsoft Teams Web', host: 'teams.microsoft.com', url: 'https://teams.microsoft.com', category: 'Collaboration' },
  { id: 'azure', name: 'Azure Portal & ARM', host: 'portal.azure.com', url: 'https://portal.azure.com', category: 'Azure Cloud' },
  { id: 'intune', name: 'Microsoft Intune MDM', host: 'manage.microsoft.com', url: 'https://manage.microsoft.com', category: 'Endpoint' },
  { id: 'learn', name: 'Microsoft Learn Catalog', host: 'learn.microsoft.com', url: 'https://learn.microsoft.com/api/catalog/?locale=en-us&type=certifications', category: 'Academy' },
  { id: 'm365status', name: 'Azure Status Feed', host: 'azurestatuscdn.azureedge.net', url: 'https://azurestatuscdn.azureedge.net/en-us/status/feed/', category: 'Service Health' },
];

export async function runMicrosoftNetworkTest() {
  const results = await Promise.all(
    MS_ENDPOINTS.map(async (ep) => {
      const started = Date.now();
      let resolvedIp = null;
      try {
        const looked = await dns.lookup(ep.host);
        resolvedIp = looked.address;
      } catch {
        resolvedIp = null;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      try {
        const res = await fetch(ep.url, {
          method: 'HEAD',
          headers: { 'User-Agent': 'MS365-Help-NetTest/2.0' },
          signal: controller.signal,
        });
        const latencyMs = Date.now() - started;
        return {
          ...ep,
          resolvedIp,
          httpStatus: res.status,
          latencyMs,
          reachable: res.status < 500,
          quality: latencyMs < 250 ? 'Optimal' : latencyMs < 650 ? 'Good' : 'Elevated',
        };
      } catch (err) {
        return {
          ...ep,
          resolvedIp,
          httpStatus: 0,
          latencyMs: Date.now() - started,
          reachable: false,
          quality: 'Unreachable',
          error: err.message,
        };
      } finally {
        clearTimeout(timer);
      }
    })
  );

  const reachableCount = results.filter((r) => r.reachable).length;
  const avgLatencyMs = Math.round(
    results.filter((r) => r.reachable).reduce((acc, r) => acc + r.latencyMs, 0) /
      Math.max(1, reachableCount)
  );

  return {
    ok: true,
    reachableCount,
    totalCount: results.length,
    avgLatencyMs,
    endpoints: results,
    testedAt: new Date().toISOString(),
  };
}
