import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Fingerprint,
  Gauge,
  Globe,
  Key,
  KeyRound,
  Layers,
  Link2,
  Lock,
  Network,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  ThumbsUp,
  Wifi,
  Wrench,
} from 'lucide-react';
import { AUTOMATION_VAULT, LICENSE_MATRIX, RBAC_LEAST_PRIVILEGE_MAP } from '../data/msArsenal';
import type { UIStrings } from '../i18n/translations';
import {
  BreakGlassEncoderTool,
  CaPolicyBuilderTool,
  ErrorCodeTool,
  SpfLookupTool,
  TeamsQosPlannerTool,
  Win32PackagerTool,
} from './ExtraITTools';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface TenantLookupResult {
  ok: boolean;
  domain?: string;
  tenantId?: string | null;
  found?: boolean;
  namespaceType?: string;
  federationBrandName?: string | null;
  cloudInstance?: string;
  regionScope?: string;
  issuer?: string | null;
  authorizationEndpoint?: string | null;
  tokenEndpoint?: string | null;
  jwksUri?: string | null;
  latencyMs?: number;
  error?: string;
}

interface IpInspectResult {
  ok: boolean;
  detectedIp: string;
  publicEgressIp: string;
  ipVersion: string;
  entraNamedLocationCidr: string;
  subnetCidr24: string | null;
  geo?: {
    city?: string | null;
    region?: string | null;
    country?: string | null;
    org?: string | null;
    asn?: string | null;
    timezone?: string | null;
  } | null;
  userAgent: string;
  checkedAt: string;
}

interface DnsAuditResult {
  ok: boolean;
  domain?: string;
  score?: number;
  checks?: {
    hasMicrosoftMx: boolean;
    hasMicrosoftSpf: boolean;
    hasDkim: boolean;
    hasDmarc: boolean;
    hasMsVerification: boolean;
  };
  mxRecords?: { exchange: string; priority: number }[];
  spfRecord?: string | null;
  dmarcRecord?: string | null;
  dkimSelectors?: { selector1: string | null; selector2: string | null };
  autodiscoverTarget?: string | null;
  aRecords?: string[];
  error?: string;
}

interface AppLearnNetworkSpec {
  minMbps: number;
  recommendedMbps: number;
  bandwidthBreakdown: string;
  maxLatencyMs: number;
  maxJitterMs: number;
  maxLossPct: number;
  optimizationTier: 'Optimize' | 'Allow' | 'Default';
  tcpPorts: string;
  udpPorts: string;
  sslInspectionPolicy: 'MUST_BYPASS' | 'AVOID_INSPECTION' | 'STANDARD_INSPECTION_OK';
  learnDocTitle: string;
  learnDocUrl: string;
}

interface MicrosoftServiceProbe {
  id: string;
  name: string;
  suiteRole: string;
  productKey: MsProductKey;
  category: string;
  host: string;
  browserProbeUrl: string;
  resolvedIp: string | null;
  dnsMs: number;
  httpStatus: number;
  statusNote: string;
  latencyMs: number;
  reachable: boolean;
  quality: string;
  learnSpec: AppLearnNetworkSpec;
  allowedDomains: string[];
  liveAreaDomainCount: number;
  ipRanges: string[];
  liveAreaIpCount: number;
  improveAdvice: string;
  doNotAdvice: string;
}

interface ClientAppProbe {
  reachable: boolean;
  coldRttMs: number;
  warmRttMs: number;
  jitterMs: number;
}

interface BandwidthTelemetry {
  measuredMbps: number;
  learnCdnMbps: number | null;
  portalDownloadMbps: number | null;
  portalUploadMbps: number | null;
  navigatorDownlinkMbps: number | null;
  avgJitterMs: number;
  sourceLabel: string;
  measuredAt: string;
}

interface NetworkTestResult {
  ok: boolean;
  reachableCount: number;
  totalCount: number;
  avgLatencyMs: number;
  endpointsVersion?: string;
  services: MicrosoftServiceProbe[];
  testedAt: string;
}

const SAMPLE_JWT =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Im1zMzY1LWRlbW8ifQ.' +
  'eyJhdWQiOiJodHRwczovL2dyYXBoLm1pY3Jvc29mdC5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC83MmY5ODhiZi04NmYxLTQxYWYtOTFhYi0yZDdjZDAxMWRiNDcvIiwidGlkIjoiNzJmOTg4YmYtODZmMS00MWFmLTkxYWItMmQ3Y2QwMTFkYjQ3IiwidXBuIjoiYWRtaW5AbXMzNjUuaGVscCIsInNjcCI6IlVzZXIuUmVhZC5BbGwgR3JvdXAuUmVhZC5BbGwiLCJhbXIiOlsicHdkIiwibWZhIl19.' +
  'demo-signature';

const ADMIN_PORTALS = [
  { name: 'Microsoft 365 Admin', url: 'https://admin.microsoft.com', logo: 'm365' as const, desc: 'Users, billing & licenses' },
  { name: 'Microsoft Entra ID', url: 'https://entra.microsoft.com', logo: 'entra' as const, desc: 'Tenant ID, Conditional Access & PIM' },
  { name: 'Microsoft Intune', url: 'https://intune.microsoft.com', logo: 'intune' as const, desc: 'Devices, Autopilot & BitLocker' },
  { name: 'Exchange Admin Center', url: 'https://admin.exchange.microsoft.com', logo: 'exchange' as const, desc: 'Mail flow, DKIM & traces' },
  { name: 'Microsoft Defender XDR', url: 'https://security.microsoft.com', logo: 'defender' as const, desc: 'Incidents, Safe Links & EDR' },
  { name: 'Microsoft Purview', url: 'https://purview.microsoft.com', logo: 'purview' as const, desc: 'DLP, Sensitivity Labels & Audit' },
  { name: 'Teams Admin Center', url: 'https://admin.teams.microsoft.com', logo: 'teams' as const, desc: 'Voice, meetings & policies' },
  { name: 'Azure Portal', url: 'https://portal.azure.com', logo: 'azure' as const, desc: 'VNets, AKS, VMs & RBAC' },
  { name: 'Graph Explorer', url: 'https://developer.microsoft.com/en-us/graph/graph-explorer', logo: 'graph' as const, desc: 'Test REST APIs & permissions' },
  { name: 'Azure Status', url: 'https://azure.status.microsoft/en-us/status', logo: 'azure' as const, desc: 'Live regional availability' },
];

function decodeJwtPart(b64: string) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  return JSON.parse(atob(padded));
}

function randomGuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function randomPassphrase(len = 28) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-';
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export function ITToolsHub({ strings }: { strings: UIStrings }) {
  const [activeTool, setActiveTool] = useState<
    | 'tenantid'
    | 'myip'
    | 'network'
    | 'dns'
    | 'jwt'
    | 'safelinks'
    | 'permissions'
    | 'licensing'
    | 'lifecycle'
    | 'vault'
    | 'rbac'
    | 'utilities'
    | 'spfcheck'
    | 'errordecoder'
    | 'win32'
    | 'qosplanner'
    | 'catemplate'
    | 'encoder'
  >('tenantid');
  const [safeLinkInput, setSafeLinkInput] = useState(
    'https://nam12.safelinks.protection.outlook.com/?url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fentra%2Fidentity%2Fconditional-access%2F&data=05%7C02%7Cadmin%40ms365.help%7C&sdata=demo&reserved=0'
  );
  const [mailHeaderInput, setMailHeaderInput] = useState(
    'Authentication-Results: spf=pass (sender IP is 40.107.22.51) smtp.mailfrom=microsoft.com; dkim=pass (signature was verified) header.d=microsoft.com; dmarc=pass action=none header.from=microsoft.com; compauth=pass reason=100\nX-Forefront-Antispam-Report: CIP:40.107.22.51;CTRY:US;LANG:en;SCL:1;SRV:;IPV:NLI;SFV:NSPM;BCL:0;'
  );
  const [selectedGraphGoals, setSelectedGraphGoals] = useState<string[]>(['read-users', 'audit-signin']);
  const [licenseNeeds, setLicenseNeeds] = useState<string[]>(['intune', 'ca', 'defender']);
  const [lifecycleQuery, setLifecycleQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [vaultCategory, setVaultCategory] = useState<string>('All');
  const [vaultQuery, setVaultQuery] = useState<string>('');
  const [rbacQuery, setRbacQuery] = useState<string>('');

  // 1. Tenant ID Lookup state
  const [tenantDomain, setTenantDomain] = useState('microsoft.com');
  const [tenantLoading, setTenantLoading] = useState(false);
  const [tenantResult, setTenantResult] = useState<TenantLookupResult | null>(null);

  // 2. My IP state
  const [ipLoading, setIpLoading] = useState(false);
  const [ipResult, setIpResult] = useState<IpInspectResult | null>(null);

  // 3. Network, Bandwidth & App Advisor state
  const [netLoading, setNetLoading] = useState(false);
  const [netResult, setNetResult] = useState<NetworkTestResult | null>(null);
  const [clientProbes, setClientProbes] = useState<Record<string, ClientAppProbe>>({});
  const [bandwidth, setBandwidth] = useState<BandwidthTelemetry | null>(null);
  const [concurrentUsers, setConcurrentUsers] = useState<number>(1);
  const [manualWanMbps, setManualWanMbps] = useState<string>('');
  const [netSubTab, setNetSubTab] = useState<'apps' | 'advice' | 'domains'>('apps');
  const [netFilter, setNetFilter] = useState<'all' | 'optimal' | 'attention' | 'blocked'>('all');
  const [selectedDomainAppId, setSelectedDomainAppId] = useState<string>('all');

  // 4. DNS Audit state
  const [dnsDomain, setDnsDomain] = useState('microsoft.com');
  const [dnsLoading, setDnsLoading] = useState(false);
  const [dnsResult, setDnsResult] = useState<DnsAuditResult | null>(null);

  // 5. Local JWT Decoder state
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  // 6. Azure Subnet CIDR + GUID / Password Generator
  const [cidrPrefix, setCidrPrefix] = useState<number>(24);
  const [guidList, setGuidList] = useState<string[]>(() => [randomGuid(), randomGuid()]);
  const [secretText, setSecretText] = useState<string>(() => randomPassphrase());

  function copyVal(key: string, val: string) {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  }

  async function runTenantLookup(domainOverride?: string) {
    const target = (domainOverride ?? tenantDomain).trim();
    if (!target) return;
    setTenantLoading(true);
    try {
      const r = await fetch(`/api/tools/tenant?domain=${encodeURIComponent(target)}`);
      const data = (await r.json()) as TenantLookupResult;
      setTenantResult(data);
    } catch (err) {
      setTenantResult({ ok: false, error: (err as Error).message });
    } finally {
      setTenantLoading(false);
    }
  }

  async function runIpLookup() {
    setIpLoading(true);
    try {
      const r = await fetch('/api/tools/myip');
      const data = (await r.json()) as IpInspectResult;
      setIpResult(data);
    } finally {
      setIpLoading(false);
    }
  }

  async function runBrowserBandwidthAndAccessProbes(services: MicrosoftServiceProbe[]) {
    // 1. Measure real Internet Download Bandwidth directly from Microsoft Learn CDN (CORS '*')
    let learnCdnMbps: number | null = null;
    let portalDownloadMbps: number | null = null;
    let portalUploadMbps: number | null = null;

    try {
      const url = 'https://learn.microsoft.com/api/catalog/?locale=en-us&type=learningPaths';
      const t0 = performance.now();
      const res = await fetch(url, { cache: 'reload' });
      const buf = await res.arrayBuffer();
      const elapsedSec = Math.max(0.05, (performance.now() - t0) / 1000);
      const perfEntries = performance.getEntriesByName(url);
      const latestEntry = perfEntries[perfEntries.length - 1] as PerformanceResourceTiming | undefined;
      // Known wire size of gzipped Learn learningPaths catalog is 262,982 bytes (~2.10 Mb)
      const wireBytes =
        latestEntry && latestEntry.encodedBodySize > 0
          ? latestEntry.encodedBodySize
          : Math.min(buf.byteLength, 262982);
      learnCdnMbps = Number(((wireBytes * 8) / (elapsedSec * 1_000_000)).toFixed(2));
    } catch {
      learnCdnMbps = null;
    }

    // 2. Fallback / companion portal link speed test (uncompressed deterministic binary payload)
    try {
      const dlStart = performance.now();
      const dlRes = await fetch('/api/tools/bandwidth-sample?kb=512', { cache: 'no-store' });
      const dlBuf = await dlRes.arrayBuffer();
      const dlSec = Math.max(0.008, (performance.now() - dlStart) / 1000);
      portalDownloadMbps = Number(((dlBuf.byteLength * 8) / (dlSec * 1_000_000)).toFixed(2));

      const ulPayload = new Uint8Array(128 * 1024);
      const ulStart = performance.now();
      await fetch('/api/tools/bandwidth-sample', {
        method: 'POST',
        body: ulPayload,
        headers: { 'Content-Type': 'application/octet-stream' },
      });
      const ulSec = Math.max(0.008, (performance.now() - ulStart) / 1000);
      portalUploadMbps = Number(((ulPayload.byteLength * 8) / (ulSec * 1_000_000)).toFixed(2));
    } catch {
      // ignore if offline
    }

    const navConn = (navigator as unknown as { connection?: { downlink?: number } }).connection;
    const navigatorDownlinkMbps =
      typeof navConn?.downlink === 'number' && navConn.downlink > 0 ? navConn.downlink : null;

    // Prefer Microsoft Learn Internet CDN measurement when available, otherwise Navigator/Portal
    const measuredMbps =
      learnCdnMbps !== null && learnCdnMbps > 0
        ? learnCdnMbps
        : navigatorDownlinkMbps ?? portalDownloadMbps ?? 0;

    // 3. Measure direct browser-to-Microsoft reachability, Cold/Warm RTT & Jitter sequentially in pairs
    // so concurrent TLS handshakes & downloads never artificially inflate RTT on moderate links.
    const probeEntries: (readonly [string, ClientAppProbe])[] = [];
    for (let i = 0; i < services.length; i += 2) {
      const pair = services.slice(i, i + 2);
      const batch = await Promise.all(
        pair.map(async (svc) => {
          const probeOnce = async () => {
            const ctrl = new AbortController();
            const tid = setTimeout(() => ctrl.abort(), 5000);
            const s = performance.now();
            try {
              await fetch(svc.browserProbeUrl, {
                mode: 'no-cors',
                cache: 'no-store',
                signal: ctrl.signal,
              });
              return { ok: true, ms: Math.round(performance.now() - s) };
            } catch {
              return { ok: false, ms: Math.round(performance.now() - s) };
            } finally {
              clearTimeout(tid);
            }
          };

          const pass1 = await probeOnce();
          const pass2 = pass1.ok ? await probeOnce() : pass1;
          const warmRttMs = pass2.ok ? Math.min(pass1.ms, pass2.ms) : pass1.ms;
          const jitterMs = pass1.ok && pass2.ok ? Math.abs(pass1.ms - pass2.ms) : 0;

          return [
            svc.id,
            {
              reachable: pass1.ok || pass2.ok,
              coldRttMs: pass1.ms,
              warmRttMs,
              jitterMs,
            } satisfies ClientAppProbe,
          ] as const;
        })
      );
      probeEntries.push(...batch);
    }

    const probeMap = Object.fromEntries(probeEntries);
    const validJitters = probeEntries.filter(([, v]) => v.reachable).map(([, v]) => v.jitterMs);
    const avgJitterMs = validJitters.length
      ? Math.round(validJitters.reduce((a, b) => a + b, 0) / validJitters.length)
      : 0;

    setClientProbes(probeMap);
    setBandwidth({
      measuredMbps,
      learnCdnMbps,
      portalDownloadMbps,
      portalUploadMbps,
      navigatorDownlinkMbps,
      avgJitterMs,
      sourceLabel: learnCdnMbps
        ? 'Live Microsoft Learn CDN (Internet)'
        : navigatorDownlinkMbps
        ? 'Browser Network Information API'
        : 'Portal Link Fallback',
      measuredAt: new Date().toISOString(),
    });
  }

  async function runNetworkTest() {
    setNetLoading(true);
    try {
      const r = await fetch('/api/tools/networktest');
      const data = (await r.json()) as NetworkTestResult;
      setNetResult(data);
      if (data.services?.length) {
        await runBrowserBandwidthAndAccessProbes(data.services);
      }
    } finally {
      setNetLoading(false);
    }
  }

  async function runDnsAudit(domainOverride?: string) {
    const target = (domainOverride ?? dnsDomain).trim();
    if (!target) return;
    setDnsLoading(true);
    try {
      const r = await fetch(`/api/tools/dns?domain=${encodeURIComponent(target)}`);
      const data = (await r.json()) as DnsAuditResult;
      setDnsResult(data);
    } catch (err) {
      setDnsResult({ ok: false, error: (err as Error).message });
    } finally {
      setDnsLoading(false);
    }
  }

  // Run initial lookups cleanly on mount / tab selection
  useEffect(() => {
    runTenantLookup('microsoft.com');
    runIpLookup();
  }, []);

  useEffect(() => {
    if (activeTool === 'network' && !netResult && !netLoading) runNetworkTest();
    if (activeTool === 'dns' && !dnsResult && !dnsLoading) runDnsAudit('microsoft.com');
  }, [activeTool]);

  // Decode JWT locally
  let decodedJwt: { header: Record<string, unknown>; payload: Record<string, unknown> } | null = null;
  let jwtError: string | null = null;
  if (jwtInput.trim()) {
    try {
      const parts = jwtInput.trim().split('.');
      if (parts.length < 2) throw new Error('Expected header.payload.signature JWT format');
      decodedJwt = {
        header: decodeJwtPart(parts[0]),
        payload: decodeJwtPart(parts[1]),
      };
    } catch (err) {
      jwtError = (err as Error).message;
    }
  }

  const totalIps = Math.pow(2, 32 - cidrPrefix);
  const azureUsableIps = Math.max(0, totalIps - 5);

  const toolsTabs = [
    { id: 'tenantid', label: 'WhatIsMyTenantID', sub: 'Entra GUID Lookup', icon: Fingerprint },
    { id: 'myip', label: 'MyIP & Named CIDR', sub: 'Conditional Access IP', icon: Globe },
    { id: 'network', label: 'M365 Network & Apps', sub: 'Bandwidth, Access & Domains', icon: Network },
    { id: 'dns', label: 'Live MX / SPF / DKIM', sub: 'Mail Health Audit', icon: Server },
    { id: 'jwt', label: 'Entra JWT Decoder', sub: 'Local Claims Reader', icon: KeyRound },
    { id: 'safelinks', label: 'SafeLinks & Header', sub: 'URL + EOP SPF/SCL Parser', icon: Link2 },
    { id: 'permissions', label: 'Graph Scope Builder', sub: 'Least-Privilege + CA JSON', icon: Key },
    { id: 'licensing', label: 'M365 License Advisor', sub: 'SKU Matcher & Quotas', icon: Layers },
    { id: 'lifecycle', label: 'Microsoft EOS Dates', sub: 'Win 11 / Server / M365 EOL', icon: CalendarClock },
    { id: 'vault', label: 'Scripts, KQL & Copilot', sub: '17 Ready Recipes', icon: Terminal },
    { id: 'rbac', label: 'Least-Privilege RBAC', sub: 'Zero Trust Role Guide', icon: ShieldCheck },
    { id: 'utilities', label: 'CIDR, GUID & Portals', sub: 'Subnet & Admin Links', icon: Wrench },
    { id: 'spfcheck', label: 'SPF Lookup Counter', sub: '10-DNS RFC 7208 Check', icon: ShieldAlert },
    { id: 'errordecoder', label: 'Error & Exit Codes', sub: 'AADSTS, Intune & MSI', icon: AlertTriangle },
    { id: 'win32', label: 'Intune Win32 Builder', sub: '.intunewin & Silent Args', icon: Layers },
    { id: 'qosplanner', label: 'Teams QoS Planner', sub: 'WAN Mbps & DSCP Script', icon: Gauge },
    { id: 'catemplate', label: 'CA Policy JSON', sub: 'Report-Only Graph Spec', icon: Lock },
    { id: 'encoder', label: 'Break-Glass & Base64', sub: 'WebCrypto + SAML Helper', icon: KeyRound },
  ] as const;

  const vaultCategories = ['All', ...Array.from(new Set(AUTOMATION_VAULT.map((v) => v.category)))];
  const filteredVault = AUTOMATION_VAULT.filter((item) => {
    if (vaultCategory !== 'All' && item.category !== vaultCategory) return false;
    if (
      vaultQuery.trim() &&
      !`${item.title} ${item.purpose} ${item.code} ${item.category}`.toLowerCase().includes(vaultQuery.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredRbac = RBAC_LEAST_PRIVILEGE_MAP.filter((r) =>
    !rbacQuery.trim()
      ? true
      : `${r.task} ${r.domain} ${r.leastPrivilegeRole} ${r.reason}`.toLowerCase().includes(rbacQuery.trim().toLowerCase())
  );

  return (
    <div className="space-y-5 animate-panel-reveal">
      {/* Compact Header Strip */}
      <div className="glass-card rounded-3xl px-5 py-4 sm:px-7 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="sky-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold">
              <Wrench className="h-3 w-3" /> ms365.help Daily Toolkit
            </span>
            <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold">
              Live APIs + Zero-Trust Utilities
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
            Microsoft IT Tools Hub &amp; Live Diagnostics
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)] max-w-xl">
          Live OpenID Tenant ID lookup, public IP &amp; Named Location CIDR helper, real-time M365 connectivity probes, live MX/SPF/DKIM audit, local JWT decoder, PowerShell/KQL vault, and RBAC role finder.
        </p>
      </div>

      {/* Split Workbench: Left Tool Rail + Right Active Live Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-3 glass-card rounded-3xl p-2.5 flex lg:flex-col gap-1.5 overflow-x-auto lg:sticky lg:top-20">
          {toolsTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`flex shrink-0 lg:w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition cursor-pointer ${
                  active
                    ? 'mint-pill-btn'
                    : 'hover:bg-emerald-500/8 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold whitespace-nowrap lg:whitespace-normal">{t.label}</div>
                  <div className={`text-[10px] hidden lg:block ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                    {t.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-5 min-w-0">

      {/* TOOL 1: WHAT IS MY TENANT ID */}
      {activeTool === 'tenantid' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MsProductLogo product="entra" size={34} />
              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  What Is My Microsoft Entra / Azure AD Tenant ID?
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Queries Microsoft’s live OpenID Connect &amp; UserRealm discovery endpoints for any domain.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['microsoft.com', 'github.com', 'dell.com'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setTenantDomain(sample);
                    runTenantLookup(sample);
                  }}
                  className="rounded-xl border border-emerald-500/20 bg-white/65 dark:bg-emerald-950/40 px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--text-primary)] hover:border-emerald-500 cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runTenantLookup();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
              <input
                type="text"
                value={tenantDomain}
                onChange={(e) => setTenantDomain(e.target.value)}
                placeholder="Enter domain (e.g. microsoft.com or yourcompany.com)"
                className="w-full rounded-2xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/45 pl-10 pr-4 py-3 text-sm font-mono text-[var(--text-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={tenantLoading}
              className="mint-pill-btn flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {tenantLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Fingerprint className="h-4 w-4" />}
              Lookup Tenant ID
            </button>
          </form>

          {tenantResult && (
            tenantResult.ok && tenantResult.found ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-gradient-to-br from-emerald-500/15 via-white/80 to-sky-500/12 dark:from-emerald-950/60 dark:via-emerald-950/45 dark:to-sky-950/45 border border-emerald-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Live Tenant GUID for {tenantResult.domain}
                    </div>
                    <div className="mt-1 font-mono text-lg sm:text-2xl font-extrabold text-[var(--text-primary)] break-all">
                      {tenantResult.tenantId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal('tid', tenantResult.tenantId || '')}
                    className="mint-pill-btn shrink-0 flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    {copiedKey === 'tid' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedKey === 'tid' ? strings.copied : 'Copy Tenant ID'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Namespace Type</div>
                    <div className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                      {tenantResult.namespaceType}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Brand Name</div>
                    <div className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                      {tenantResult.federationBrandName || 'Not Set'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Region Scope</div>
                    <div className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                      {tenantResult.regionScope} ({tenantResult.cloudInstance})
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Discovery Latency</div>
                    <div className="mt-1 font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-300">
                      {tenantResult.latencyMs} ms
                    </div>
                  </div>
                </div>

                <div className="code-glass rounded-2xl p-4 space-y-1.5 text-xs">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">OpenID Endpoints</div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] break-words">
                    Issuer: {tenantResult.issuer}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] break-words">
                    Token: {tenantResult.tokenEndpoint}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs font-semibold text-amber-800 dark:text-amber-200">
                {tenantResult.error || `No active Microsoft Entra ID tenant found for "${tenantDomain}". Check spelling or verify the domain is registered in Microsoft 365.`}
              </div>
            )
          )}
        </section>
      )}

      {/* TOOL 2: MY IP & NAMED LOCATION HELPER */}
      {activeTool === 'myip' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MsProductLogo product="defender" size={34} />
              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  My Public IP &amp; Entra Conditional Access Named Location Helper
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Verify your public egress IPv4/IPv6, ASN, location, and exact CIDR range for Entra ID Trusted Named Locations.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={runIpLookup}
              disabled={ipLoading}
              className="mint-pill-btn flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${ipLoading ? 'animate-spin' : ''}`} />
              Refresh IP
            </button>
          </div>

          {ipResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-3xl bg-emerald-500/12 border border-emerald-500/30 p-5 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Detected Public IP ({ipResult.ipVersion})
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-[var(--text-primary)]">
                    {ipResult.publicEgressIp}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal('myip', ipResult.publicEgressIp)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/18 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    {copiedKey === 'myip' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedKey === 'myip' ? strings.copied : 'Copy IP'}
                  </button>
                </div>

                <div className="rounded-3xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/35 p-5 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                    Entra Named Location CIDR
                  </div>
                  <div className="font-mono text-lg font-extrabold text-[var(--text-primary)]">
                    {ipResult.entraNamedLocationCidr}
                  </div>
                  {ipResult.subnetCidr24 && (
                    <div className="font-mono text-xs text-[var(--text-secondary)]">
                      /24 Subnet: {ipResult.subnetCidr24}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/35 p-5 space-y-1">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                    Network / ISP / Region
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {ipResult.geo?.org || 'Detected Network'}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {[ipResult.geo?.city, ipResult.geo?.region, ipResult.geo?.country].filter(Boolean).join(', ') || 'Global Egress'}
                  </div>
                  {ipResult.geo?.asn && (
                    <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-300">
                      {ipResult.geo.asn}
                    </div>
                  )}
                </div>
              </div>

              <div className="code-glass rounded-2xl p-4 text-xs">
                <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">Client User-Agent Header</div>
                <div className="font-mono text-[11px] text-[var(--text-secondary)] break-words">
                  {ipResult.userAgent}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOOL 3: MICROSOFT APPLICATION-WISE NETWORK, LEARN BANDWIDTH & ALLOWED DOMAINS ADVISOR */}
      {activeTool === 'network' && (() => {
        const services = netResult?.services || [];
        const customWan = Number(manualWanMbps);
        const effectiveMbps =
          manualWanMbps.trim() !== '' && !Number.isNaN(customWan) && customWan >= 0
            ? customWan
            : bandwidth?.measuredMbps ?? 0;

        type EvaluatedApp = MicrosoftServiceProbe & {
          client?: ClientAppProbe;
          effectiveAccessible: boolean;
          effectiveLatencyMs: number;
          effectiveJitterMs: number;
          reqMinMbps: number;
          reqRecMbps: number;
          latencyPass: boolean;
          minBwPass: boolean;
          recBwPass: boolean;
          verdict: 'optimal' | 'attention' | 'blocked';
          verdictLabel: string;
          reasons: string[];
        };

        const evaluatedApps: EvaluatedApp[] = services.map((svc) => {
          const client = clientProbes[svc.id];
          const effectiveAccessible = client ? client.reachable : svc.reachable;
          const effectiveLatencyMs = client?.warmRttMs ?? svc.latencyMs;
          const effectiveJitterMs = client?.jitterMs ?? 0;
          const reqMinMbps = Number((svc.learnSpec.minMbps * concurrentUsers).toFixed(2));
          const reqRecMbps = Number((svc.learnSpec.recommendedMbps * concurrentUsers).toFixed(2));

          const latencyPass = effectiveLatencyMs <= svc.learnSpec.maxLatencyMs;
          const hasBw = effectiveMbps > 0;
          const minBwPass = !hasBw || effectiveMbps >= reqMinMbps;
          const recBwPass = !hasBw || effectiveMbps >= reqRecMbps;

          const reasons: string[] = [];
          if (!effectiveAccessible) {
            reasons.push(`Browser/network probe blocked or timed out reaching ${svc.host}`);
          }
          if (effectiveAccessible && !latencyPass) {
            reasons.push(
              `Client RTT ${effectiveLatencyMs} ms exceeds Learn threshold (${svc.learnSpec.maxLatencyMs} ms)`
            );
          }
          if (effectiveAccessible && hasBw && !minBwPass) {
            reasons.push(
              `Available ${effectiveMbps} Mbps is below Learn minimum ${reqMinMbps} Mbps for ${concurrentUsers} user${concurrentUsers > 1 ? 's' : ''}`
            );
          } else if (effectiveAccessible && hasBw && !recBwPass) {
            reasons.push(
              `Meets minimum (${reqMinMbps} Mbps), below optimal ${reqRecMbps} Mbps for peak concurrent load`
            );
          }
          if (effectiveAccessible && effectiveJitterMs > svc.learnSpec.maxJitterMs) {
            reasons.push(
              `Jitter ${effectiveJitterMs} ms exceeds Learn ${svc.learnSpec.maxJitterMs} ms limit`
            );
          }

          const verdict: EvaluatedApp['verdict'] = !effectiveAccessible
            ? 'blocked'
            : !latencyPass || !minBwPass || !recBwPass || effectiveJitterMs > svc.learnSpec.maxJitterMs
            ? 'attention'
            : 'optimal';

          const verdictLabel =
            verdict === 'optimal'
              ? 'Optimal'
              : verdict === 'blocked'
              ? 'Blocked'
              : !latencyPass || !minBwPass
              ? 'Degraded'
              : 'Watch Capacity';

          return {
            ...svc,
            client,
            effectiveAccessible,
            effectiveLatencyMs,
            effectiveJitterMs,
            reqMinMbps,
            reqRecMbps,
            latencyPass,
            minBwPass,
            recBwPass,
            verdict,
            verdictLabel,
            reasons,
          };
        });

        const accessibleAppsCount = evaluatedApps.filter((a) => a.effectiveAccessible).length;
        const optimalCount = evaluatedApps.filter((a) => a.verdict === 'optimal').length;
        const attentionCount = evaluatedApps.filter((a) => a.verdict === 'attention').length;
        const blockedCount = evaluatedApps.filter((a) => a.verdict === 'blocked').length;

        const filteredApps = evaluatedApps.filter((a) => {
          if (netFilter === 'all') return true;
          return a.verdict === netFilter;
        });

        const domainsForScope =
          selectedDomainAppId === 'all'
            ? evaluatedApps
            : evaluatedApps.filter((a) => a.id === selectedDomainAppId);

        const allUniqueDomains = Array.from(
          new Set(domainsForScope.flatMap((a) => a.allowedDomains))
        );
        const allUniqueIps = Array.from(new Set(domainsForScope.flatMap((a) => a.ipRanges)));
        const pacBypassScript = `// ms365.help Direct Local Breakout PAC Snippet (${selectedDomainAppId})\nfunction FindProxyForURL(url, host) {\n  var m365Hosts = ${JSON.stringify(allUniqueDomains.slice(0, 35), null, 4)};\n  for (var i = 0; i < m365Hosts.length; i++) {\n    if (shExpMatch(host, m365Hosts[i])) return "DIRECT";\n  }\n  return "PROXY proxy.corp.local:8080";\n}`;

        const improveList = evaluatedApps.filter((a) => a.verdict !== 'optimal');
        const healthyList = evaluatedApps.filter((a) => a.verdict === 'optimal');

        return (
          <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
            {/* Header + Run Action */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <MsProductLogo product="teams" size={38} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                      Microsoft App Access, Learn Bandwidth &amp; Allowed Domains Advisor
                    </h2>
                    {netResult?.endpointsVersion && (
                      <span className="sky-accent-badge rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold">
                        O365 Endpoints v{netResult.endpointsVersion}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Probes reachability &amp; throughput from <strong>your browser network</strong> directly to Microsoft across 10 apps, benchmarks against official Microsoft Learn articles, exports firewall allowlists, and highlights what to improve vs leave untouched.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={runNetworkTest}
                disabled={netLoading}
                className="mint-pill-btn shrink-0 flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${netLoading ? 'animate-spin' : ''}`} />
                {netLoading ? 'Testing Bandwidth & 10 Apps...' : 'Re-Run Network & Bandwidth Test'}
              </button>
            </div>

            {/* Live Network + Bandwidth Scorecard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="skeuo-well rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <span>Your Network Access</span>
                  <Wifi className="h-3.5 w-3.5" />
                </div>
                <div className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  {services.length ? `${accessibleAppsCount} / ${services.length}` : '—'}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {blockedCount > 0
                    ? `${blockedCount} blocked from browser • ${optimalCount} optimal`
                    : `${optimalCount} optimal • ${attentionCount} watch capacity`}
                </div>
              </div>

              <div className="skeuo-well rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  <span>Microsoft Learn Bandwidth</span>
                  <Gauge className="h-3.5 w-3.5" />
                </div>
                <div className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  {effectiveMbps > 0 ? `${effectiveMbps} Mbps` : netLoading ? 'Measuring...' : '—'}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  {manualWanMbps.trim() !== ''
                    ? 'Manual branch WAN simulation active'
                    : bandwidth?.sourceLabel || 'Downstream Microsoft CDN speed'}
                </div>
              </div>

              <div className="skeuo-well rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  <span>Client RTT &amp; Jitter</span>
                  <Activity className="h-3.5 w-3.5" />
                </div>
                <div className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  {evaluatedApps.length
                    ? `${Math.round(
                        evaluatedApps.reduce((a, b) => a + b.effectiveLatencyMs, 0) /
                          evaluatedApps.length
                      )} ms`
                    : '—'}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Avg Jitter: {bandwidth?.avgJitterMs ?? 0} ms (Teams target &lt; 30 ms)
                </div>
              </div>

              <div className="skeuo-well rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  <span>Concurrent Users / WAN Sim</span>
                  <span>{concurrentUsers} {concurrentUsers === 1 ? 'User' : 'Users'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 10, 25, 50].map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setConcurrentUsers(u)}
                      className={`flex-1 rounded-lg py-1 text-[10px] font-bold cursor-pointer transition ${
                        concurrentUsers === u
                          ? 'gold-pill-btn'
                          : 'bg-white/70 dark:bg-emerald-950/50 text-[var(--text-secondary)] border border-emerald-500/15'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={manualWanMbps}
                    onChange={(e) => setManualWanMbps(e.target.value)}
                    placeholder="Sim Mbps"
                    title="Optional: test your branch Mbps ceiling (leave blank for live measured)"
                    className="w-20 rounded-lg border border-emerald-500/20 bg-white/80 dark:bg-emerald-950/50 px-2 py-1 font-mono text-[10px] text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>

            {/* Secondary Telemetry Note */}
            {bandwidth && (bandwidth.portalUploadMbps || bandwidth.navigatorDownlinkMbps) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-500/8 border border-emerald-500/18 px-4 py-2 text-[11px] text-[var(--text-secondary)]">
                <span>
                  <strong>Link Signals:</strong>{' '}
                  {bandwidth.learnCdnMbps !== null && `Microsoft Learn CDN Down: ${bandwidth.learnCdnMbps} Mbps • `}
                  {bandwidth.navigatorDownlinkMbps !== null && `Browser Downlink Est: ${bandwidth.navigatorDownlinkMbps} Mbps • `}
                  {bandwidth.portalUploadMbps !== null && `Portal Upload Probe: ${bandwidth.portalUploadMbps} Mbps`}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  Benchmarks sourced from Learn (Teams / W365 / Copilot / OneDrive / Intune)
                </span>
              </div>
            )}

            {/* Sub-Navigation inside Tool 3 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setNetSubTab('apps')}
                  className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                    netSubTab === 'apps' ? 'mint-pill-btn' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  App Bandwidth &amp; Access ({evaluatedApps.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNetSubTab('advice')}
                  className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                    netSubTab === 'advice' ? 'gold-pill-btn' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Improve vs Do NOT ({improveList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNetSubTab('domains')}
                  className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                    netSubTab === 'domains' ? 'sky-pill-btn' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Allowed Domains &amp; IPs
                </button>
              </div>

              {netSubTab === 'apps' && (
                <div className="skeuo-well rounded-2xl p-1 flex flex-wrap items-center gap-1 shrink-0">
                  {(
                    [
                      ['all', `All (${evaluatedApps.length})`],
                      ['optimal', `Optimal (${optimalCount})`],
                      ['attention', `Improve (${attentionCount})`],
                      ['blocked', `Blocked (${blockedCount})`],
                    ] as const
                  ).map(([fid, flabel]) => (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => setNetFilter(fid)}
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-bold cursor-pointer transition ${
                        netFilter === fid
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {flabel}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* SUB-TAB 1: APPLICATION-WISE ACCESS & LEARN BANDWIDTH MATRIX */}
            {netSubTab === 'apps' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredApps.map((app) => {
                  const badgeTone =
                    app.verdict === 'optimal'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : app.verdict === 'blocked'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';

                  const tierClass =
                    app.learnSpec.optimizationTier === 'Optimize'
                      ? 'gold-accent-badge'
                      : app.learnSpec.optimizationTier === 'Allow'
                      ? 'sky-accent-badge'
                      : 'violet-accent-badge';

                  const bwRatio =
                    effectiveMbps > 0
                      ? Math.min(100, Math.round((effectiveMbps / Math.max(0.1, app.reqRecMbps)) * 100))
                      : 0;

                  return (
                    <article
                      key={app.id}
                      className="skeuo-well rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-3">
                        {/* App Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/90 dark:bg-emerald-950/70 border border-emerald-500/20 shadow-sm">
                              <MsProductLogo product={app.productKey} size={24} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  {app.category}
                                </span>
                                <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${tierClass}`}>
                                  {app.learnSpec.optimizationTier}
                                </span>
                              </div>
                              <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] truncate">
                                {app.name}
                              </h3>
                              <p className="text-[11px] text-[var(--text-secondary)] truncate">
                                {app.suiteRole}
                              </p>
                            </div>
                          </div>

                          <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${badgeTone}`}>
                            {app.verdictLabel}
                          </span>
                        </div>

                        {/* Live Access & Latency Telemetry Strip */}
                        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/65 dark:bg-emerald-950/45 border border-emerald-500/15 p-2.5 text-[11px]">
                          <div>
                            <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">Browser Access</div>
                            <div className={`font-bold ${app.effectiveAccessible ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-500'}`}>
                              {app.effectiveAccessible ? 'Accessible' : 'Blocked'}
                            </div>
                            <div className="font-mono text-[10px] text-[var(--text-muted)]">{app.statusNote}</div>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">Latency / Target</div>
                            <div className={`font-mono font-bold ${app.latencyPass ? 'text-[var(--text-primary)]' : 'text-amber-600 dark:text-amber-300'}`}>
                              {app.effectiveLatencyMs}ms / &lt;{app.learnSpec.maxLatencyMs}ms
                            </div>
                            <div className="font-mono text-[10px] text-[var(--text-muted)]">Jitter ±{app.effectiveJitterMs}ms</div>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">IP &amp; TLS Rule</div>
                            <div className="font-mono font-bold text-sky-700 dark:text-sky-300 truncate">
                              {app.resolvedIp || 'Unresolved'}
                            </div>
                            <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 truncate">
                              {app.learnSpec.sslInspectionPolicy === 'MUST_BYPASS'
                                ? 'Bypass SSL Inspect'
                                : app.learnSpec.sslInspectionPolicy === 'AVOID_INSPECTION'
                                ? 'Avoid SSL Decrypt'
                                : 'TLS Inspect OK'}
                            </div>
                          </div>
                        </div>

                        {/* Learn Bandwidth Requirement Meter */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[var(--text-primary)]">
                              Learn Bandwidth ({concurrentUsers} {concurrentUsers === 1 ? 'user' : 'users'}):{' '}
                              <span className="font-mono text-emerald-700 dark:text-emerald-300">
                                {app.reqMinMbps}–{app.reqRecMbps} Mbps
                              </span>
                            </span>
                            {effectiveMbps > 0 && (
                              <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                                {effectiveMbps} Mbps ({bwRatio}%)
                              </span>
                            )}
                          </div>
                          <div className="h-2 w-full rounded-full bg-emerald-500/15 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                app.verdict === 'blocked'
                                  ? 'bg-rose-500'
                                  : app.recBwPass
                                  ? 'bg-gradient-to-r from-emerald-500 to-sky-500'
                                  : app.minBwPass
                                  ? 'bg-amber-400'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${effectiveMbps > 0 ? Math.max(8, bwRatio) : 0}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-[var(--text-muted)] leading-snug">
                            <strong>Learn Spec:</strong> {app.learnSpec.bandwidthBreakdown} • Ports TCP{' '}
                            <code className="font-mono">{app.learnSpec.tcpPorts}</code>
                            {app.learnSpec.udpPorts !== 'None' && (
                              <>
                                {' '}/ UDP <code className="font-mono">{app.learnSpec.udpPorts}</code>
                              </>
                            )}
                          </p>
                        </div>

                        {/* Allowed Domains Preview Chips */}
                        <div className="flex flex-wrap gap-1">
                          {app.allowedDomains.slice(0, 4).map((d) => (
                            <span
                              key={d}
                              className="rounded-lg bg-white/75 dark:bg-emerald-950/60 border border-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300"
                            >
                              {d}
                            </span>
                          ))}
                          {app.allowedDomains.length > 4 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDomainAppId(app.id);
                                setNetSubTab('domains');
                              }}
                              className="rounded-lg bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                            >
                              +{app.allowedDomains.length - 4} more &amp; IPs →
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Quick Action / Guidance Footer */}
                      <div className="pt-2.5 border-t border-emerald-500/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDomainAppId(app.id);
                            setNetSubTab('domains');
                          }}
                          className="font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                        >
                          Allowed Domains &amp; IPs →
                        </button>
                        <a
                          href={app.learnSpec.learnDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          Learn Article <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* SUB-TAB 2: PERSONALIZED WHAT TO IMPROVE VS WHAT NOT TO TOUCH */}
            {netSubTab === 'advice' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Left: What Needs Improvement */}
                  <div className="rounded-3xl border border-amber-500/30 bg-amber-500/8 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>What to Improve on Your Network ({improveList.length} Services Flagged)</span>
                    </div>

                    {improveList.length === 0 ? (
                      <div className="rounded-2xl bg-white/75 dark:bg-emerald-950/45 p-4 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        All 10 Microsoft services meet Learn latency, bandwidth, and access thresholds for{' '}
                        {concurrentUsers} concurrent user{concurrentUsers > 1 ? 's' : ''}! No urgent changes needed.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {improveList.map((app) => (
                          <div
                            key={app.id}
                            className="rounded-2xl bg-white/80 dark:bg-emerald-950/50 border border-amber-500/20 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--text-primary)]">
                                <MsProductLogo product={app.productKey} size={18} />
                                {app.name}
                              </div>
                              <span className="font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                {app.effectiveLatencyMs}ms • min {app.reqMinMbps} Mbps
                              </span>
                            </div>
                            {app.reasons.map((rsn) => (
                              <div key={rsn} className="text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                                • {rsn}
                              </div>
                            ))}
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              <strong className="text-emerald-700 dark:text-emerald-300">Recommended Fix:</strong>{' '}
                              {app.improveAdvice}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: What NOT to Change / Healthy Paths & Critical Don'ts */}
                  <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/8 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
                      <ThumbsUp className="h-4 w-4 shrink-0" />
                      <span>What NOT to Improve / Leave Untouched ({healthyList.length} Healthy)</span>
                    </div>

                    {healthyList.length > 0 && (
                      <div className="rounded-2xl bg-white/80 dark:bg-emerald-950/50 border border-emerald-500/20 p-3.5 space-y-1.5">
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          Already Passing Learn Baselines (Do Not Re-Route):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {healthyList.map((h) => (
                            <span
                              key={h.id}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                            >
                              <CheckCircle2 className="h-3 w-3" /> {h.name} ({h.effectiveLatencyMs}ms)
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      {evaluatedApps.slice(0, 6).map((app) => (
                        <div
                          key={app.id}
                          className="rounded-2xl bg-white/80 dark:bg-emerald-950/45 border border-rose-500/20 p-3 text-[11px] flex items-start gap-2.5"
                        >
                          <Ban className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-[var(--text-primary)]">{app.name} — Do NOT:</strong>{' '}
                            <span className="text-[var(--text-secondary)]">{app.doNotAdvice}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: ALLOWED DOMAINS, PORTS, IP RANGES & EXPORT */}
            {netSubTab === 'domains' && (
              <div className="space-y-4">
                <div className="skeuo-well clay-rail rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedDomainAppId('all')}
                    className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      selectedDomainAppId === 'all' ? 'mint-pill-btn' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    All 10 Microsoft Services
                  </button>
                  {evaluatedApps.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedDomainAppId(a.id)}
                      className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        selectedDomainAppId === a.id
                          ? 'sky-pill-btn'
                          : 'bg-white/70 dark:bg-emerald-950/45 text-[var(--text-secondary)]'
                      }`}
                    >
                      <MsProductLogo product={a.productKey} size={14} />
                      <span>{a.name.split('&')[0].trim()}</span>
                    </button>
                  ))}
                </div>

                {/* Export Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-500/8 border border-sky-500/20 px-4 py-3 text-xs">
                  <div className="font-bold text-[var(--text-primary)]">
                    Showing <span className="font-mono text-sky-700 dark:text-sky-300">{allUniqueDomains.length}</span> unique FQDNs &amp;{' '}
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">{allUniqueIps.length}</span> CIDR blocks
                    {netResult?.endpointsVersion ? ` (synced with endpoints.office.com v${netResult.endpointsVersion})` : ''}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyVal('alldomains', allUniqueDomains.join('\n'))}
                      className="mint-pill-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedKey === 'alldomains' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy Domains List
                    </button>
                    <button
                      type="button"
                      onClick={() => copyVal('pacbypass', pacBypassScript)}
                      className="sky-pill-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedKey === 'pacbypass' ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      Copy PAC Bypass Script
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const exportObj = domainsForScope.map((a) => ({
                          id: a.id,
                          application: a.name,
                          category: a.learnSpec.optimizationTier,
                          tcpPorts: a.learnSpec.tcpPorts,
                          udpPorts: a.learnSpec.udpPorts,
                          sslInspectionPolicy: a.learnSpec.sslInspectionPolicy,
                          learnMinMbpsPerUser: a.learnSpec.minMbps,
                          learnRecommendedMbpsPerUser: a.learnSpec.recommendedMbps,
                          allowedDomains: a.allowedDomains,
                          ipRanges: a.ipRanges,
                        }));
                        const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
                        const u = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = u;
                        link.download = `ms365-help-allowed-domains-${selectedDomainAppId}.json`;
                        link.click();
                        URL.revokeObjectURL(u);
                      }}
                      className="gold-pill-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Export JSON
                    </button>
                  </div>
                </div>

                {/* Per-App Detailed Domains, IPs & Ports Cards */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {domainsForScope.map((a) => (
                    <div key={a.id} className="skeuo-well rounded-3xl p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <MsProductLogo product={a.productKey} size={22} />
                          <div>
                            <h3 className="text-sm font-extrabold text-[var(--text-primary)]">{a.name}</h3>
                            <div className="text-[10px] font-mono text-[var(--text-muted)]">
                              TCP: {a.learnSpec.tcpPorts} • UDP: {a.learnSpec.udpPorts} • {a.learnSpec.sslInspectionPolicy}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyVal(`dom-${a.id}`, a.allowedDomains.join('\n'))}
                          className="rounded-xl bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                        >
                          {copiedKey === `dom-${a.id}` ? 'Copied!' : `Copy ${a.allowedDomains.length} Domains`}
                        </button>
                      </div>

                      <div className="code-glass rounded-2xl p-3 space-y-2 text-[11px]">
                        <div>
                          <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300 mb-1">
                            Allowed Domains / FQDNs ({a.liveAreaDomainCount} total in area):
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {a.allowedDomains.map((d) => (
                              <span
                                key={d}
                                className="rounded-md bg-white/80 dark:bg-emerald-950/60 border border-sky-500/20 px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)]"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-1">
                            Key IPv4 / IPv6 Subnets ({a.liveAreaIpCount} total in area):
                          </div>
                          <div className="font-mono text-[10px] text-[var(--text-secondary)] break-words">
                            {a.ipRanges.join(', ')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* TOOL 4: LIVE DOMAIN MX / SPF / DKIM / DMARC INSPECTOR */}
      {activeTool === 'dns' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <MsProductLogo product="exchange" size={34} />
            <div>
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                Live Microsoft 365 DNS, MX, SPF, DKIM &amp; DMARC Inspector
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Runs real-time DNS lookups for Exchange Online Protection MX, SPF, 2048-bit DKIM CNAME selectors, and DMARC.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runDnsAudit();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={dnsDomain}
              onChange={(e) => setDnsDomain(e.target.value)}
              placeholder="Enter domain (e.g. microsoft.com)"
              className="flex-1 rounded-2xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/45 px-4 py-3 text-sm font-mono text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={dnsLoading}
              className="mint-pill-btn flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold cursor-pointer"
            >
              {dnsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
              Inspect Live DNS
            </button>
          </form>

          {dnsResult && dnsResult.ok && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/12 p-4">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Mail Score</div>
                  <div className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-300">
                    {dnsResult.score}/100
                  </div>
                </div>
                {(
                  [
                    ['M365 MX', dnsResult.checks?.hasMicrosoftMx],
                    ['M365 SPF', dnsResult.checks?.hasMicrosoftSpf],
                    ['DKIM Keys', dnsResult.checks?.hasDkim],
                    ['DMARC Policy', dnsResult.checks?.hasDmarc],
                  ] as const
                ).map(([lbl, ok]) => (
                  <div key={lbl} className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4 flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{lbl}</span>
                    <span className={`mt-1 inline-flex items-center gap-1 font-bold ${ok ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-300'}`}>
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                      {ok ? 'Verified' : 'Check / Custom'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="code-glass rounded-2xl p-4 space-y-2">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">MX &amp; Autodiscover</div>
                  {(dnsResult.mxRecords || []).length > 0 ? (
                    dnsResult.mxRecords!.map((m) => (
                      <div key={m.exchange} className="font-mono text-[11px] text-[var(--text-primary)]">
                        [{m.priority}] {m.exchange}
                      </div>
                    ))
                  ) : (
                    <div className="text-[var(--text-muted)]">No MX records found.</div>
                  )}
                  <div className="pt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    Autodiscover: {dnsResult.autodiscoverTarget || 'Not published'}
                  </div>
                </div>

                <div className="code-glass rounded-2xl p-4 space-y-2">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">SPF, DKIM &amp; DMARC</div>
                  <div className="font-mono text-[11px] text-[var(--text-primary)] break-words">
                    SPF: {dnsResult.spfRecord || 'Not found'}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-primary)] break-words">
                    DMARC: {dnsResult.dmarcRecord || 'Not found'}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] break-words">
                    DKIM1: {dnsResult.dkimSelectors?.selector1 || 'None'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOOL 5: LOCAL ENTRA JWT TOKEN DECODER */}
      {activeTool === 'jwt' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MsProductLogo product="graph" size={34} />
              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  Entra ID JWT Token Decoder (100% Local in Browser)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tokens are decoded client-side only and never leave your browser. Inspect <code className="font-mono text-emerald-700 dark:text-emerald-300">tid</code>, <code className="font-mono text-emerald-700 dark:text-emerald-300">upn</code>, <code className="font-mono text-emerald-700 dark:text-emerald-300">scp</code>, <code className="font-mono text-emerald-700 dark:text-emerald-300">roles</code>, and <code className="font-mono text-emerald-700 dark:text-emerald-300">amr</code> MFA claims.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setJwtInput(SAMPLE_JWT)}
              className="rounded-xl border border-emerald-500/25 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
            >
              Load Sample Entra JWT
            </button>
          </div>

          <textarea
            rows={4}
            value={jwtInput}
            onChange={(e) => setJwtInput(e.target.value)}
            placeholder="Paste Entra ID / Microsoft Graph JWT (eyJ...)"
            className="w-full rounded-2xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/45 p-4 font-mono text-xs text-[var(--text-primary)]"
          />

          {jwtError && (
            <div className="rounded-xl bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-300">
              {jwtError}
            </div>
          )}

          {decodedJwt && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="code-glass rounded-2xl p-4 space-y-2">
                <div className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                  Decoded Header
                </div>
                <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                  {JSON.stringify(decodedJwt.header, null, 2)}
                </pre>
              </div>
              <div className="code-glass rounded-2xl p-4 space-y-2">
                <div className="text-xs font-extrabold uppercase text-sky-600 dark:text-sky-300">
                  Decoded Claims Payload
                </div>
                <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                  {JSON.stringify(decodedJwt.payload, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOOL 6: AZURE SUBNET CIDR + GUID/PASSWORD + ADMIN PORTALS */}
      {activeTool === 'utilities' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Azure VNet CIDR Calculator */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <MsProductLogo product="azure" size={28} />
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                    Azure Subnet CIDR &amp; Reserved IP Calculator
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Accounts automatically for Azure’s 5 reserved IPs per subnet
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[var(--text-primary)] mb-2">
                  <span>Subnet Mask Prefix</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-300">/{cidrPrefix}</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={29}
                  value={cidrPrefix}
                  onChange={(e) => setCidrPrefix(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-emerald-500/10 p-3">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Total IPs</div>
                  <div className="font-mono text-lg font-extrabold text-[var(--text-primary)]">
                    {totalIps.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-amber-500/10 p-3">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Azure Reserved</div>
                  <div className="font-mono text-lg font-extrabold text-amber-600 dark:text-amber-300">5</div>
                </div>
                <div className="rounded-2xl bg-sky-500/10 p-3">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Usable Host IPs</div>
                  <div className="font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-300">
                    {azureUsableIps.toLocaleString()}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Tip: <code className="font-mono">GatewaySubnet</code> recommends <code className="font-mono">/27</code> (27 usable); <code className="font-mono">AzureFirewallSubnet</code> requires <code className="font-mono">/26</code> (59 usable).
              </p>
            </div>

            {/* GUID & Break-Glass Password Generator */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-6 w-6 text-emerald-500" />
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                      GUID &amp; Break-Glass Passphrase Generator
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Cryptographically random UUIDs &amp; emergency admin passwords
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGuidList([randomGuid(), randomGuid()]);
                    setSecretText(randomPassphrase());
                  }}
                  className="mint-pill-btn rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  Regenerate
                </button>
              </div>

              <div className="space-y-2">
                {guidList.map((g, i) => (
                  <div key={g} className="code-glass rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[var(--text-primary)]">{g}</span>
                    <button
                      type="button"
                      onClick={() => copyVal(`guid-${i}`, g)}
                      className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 cursor-pointer"
                    >
                      {copiedKey === `guid-${i}` ? strings.copied : 'Copy GUID'}
                    </button>
                  </div>
                ))}
                <div className="code-glass rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-sky-700 dark:text-sky-300 break-all">{secretText}</span>
                  <button
                    type="button"
                    onClick={() => copyVal('secret', secretText)}
                    className="shrink-0 text-[10px] font-bold text-emerald-600 dark:text-emerald-300 cursor-pointer"
                  >
                    {copiedKey === 'secret' ? strings.copied : 'Copy Pass'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 1-Click M365 & Azure Admin Portals Directory */}
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              Official Microsoft 365 &amp; Azure Admin Portals Quick Launcher
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {ADMIN_PORTALS.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-emerald-500/18 bg-white/65 dark:bg-emerald-950/35 p-3.5 hover:border-emerald-500/50 transition flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <MsProductLogo product={p.logo} size={22} className="shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">{p.name}</div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">{p.desc}</div>
                    </div>
                  </div>
                  <ExternalLink className="h-3 w-3 text-emerald-500 shrink-0 mt-1" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 9: SAFELINKS UNWRAPPER & EXCHANGE HEADER PARSER */}
      {activeTool === 'safelinks' && (() => {
        let decodedUrl = '';
        let safeHost = '';
        try {
          const parsed = new URL(safeLinkInput.trim());
          const rawTarget = parsed.searchParams.get('url');
          decodedUrl = rawTarget ? decodeURIComponent(rawTarget) : parsed.href;
          safeHost = new URL(decodedUrl).hostname;
        } catch {
          decodedUrl = 'Paste a full https://*.safelinks.protection.outlook.com/?url=... link above to unwrap.';
        }

        const spfMatch = mailHeaderInput.match(/spf=(\w+)/i)?.[1] || 'not found';
        const dkimMatch = mailHeaderInput.match(/dkim=(\w+)/i)?.[1] || 'not found';
        const dmarcMatch = mailHeaderInput.match(/dmarc=(\w+)/i)?.[1] || 'not found';
        const compAuth = mailHeaderInput.match(/compauth=(\w+)/i)?.[1] || 'not found';
        const sclMatch = mailHeaderInput.match(/SCL:(-?\d+)/i)?.[1] || 'N/A';
        const bclMatch = mailHeaderInput.match(/BCL:(\d+)/i)?.[1] || 'N/A';

        return (
          <section className="glass-card rounded-3xl p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <MsProductLogo product="outlook" size={34} />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                  Defender SafeLinks Unwrapper &amp; EOP Email Header Analyzer
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Instantly unwrap wrapped Outlook SafeLinks URLs and inspect SPF, DKIM, DMARC, CompAuth &amp; SCL spam scores locally in your browser.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)]">Wrapped Defender SafeLink URL</label>
              <input
                type="text"
                value={safeLinkInput}
                onChange={(e) => setSafeLinkInput(e.target.value)}
                className="code-glass w-full rounded-2xl px-4 py-2.5 font-mono text-xs text-[var(--text-primary)]"
              />
              <div className="skeuo-well rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Unwrapped Destination {safeHost ? `(${safeHost})` : ''}
                  </div>
                  <div className="font-mono text-xs text-[var(--text-primary)] break-all">{decodedUrl}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyVal('safelink', decodedUrl)}
                  className="mint-pill-btn shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  {copiedKey === 'safelink' ? strings.copied : 'Copy Target URL'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-[var(--text-primary)]">
                Raw Email Authentication-Results / Forefront Header
              </label>
              <textarea
                rows={3}
                value={mailHeaderInput}
                onChange={(e) => setMailHeaderInput(e.target.value)}
                className="code-glass w-full rounded-2xl p-3.5 font-mono text-[11px] text-[var(--text-primary)]"
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  ['SPF', spfMatch],
                  ['DKIM', dkimMatch],
                  ['DMARC', dmarcMatch],
                  ['CompAuth', compAuth],
                  ['SCL Score', sclMatch === 'N/A' ? 'N/A' : `SCL ${sclMatch}`],
                  ['Bulk (BCL)', bclMatch === 'N/A' ? 'N/A' : `BCL ${bclMatch}`],
                ].map(([label, val]) => {
                  const good = /pass|scl [01-]|bcl [012]/i.test(`${label} ${val}`);
                  return (
                    <div key={label} className="skeuo-well rounded-2xl p-3">
                      <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{label}</div>
                      <div className={`mt-0.5 font-mono text-sm font-extrabold uppercase ${good ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-300'}`}>
                        {val}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* TOOL 10: GRAPH SCOPES & CONDITIONAL ACCESS GENERATOR */}
      {activeTool === 'permissions' && (() => {
        const GOAL_SCOPES: { id: string; label: string; scope: string; adminConsent: boolean }[] = [
          { id: 'read-users', label: 'Read Users & Profiles', scope: 'User.Read.All', adminConsent: true },
          { id: 'audit-signin', label: 'Read Entra Sign-In Logs', scope: 'AuditLog.Read.All', adminConsent: true },
          { id: 'intune-read', label: 'Audit Intune Managed Devices', scope: 'DeviceManagementManagedDevices.Read.All', adminConsent: true },
          { id: 'ca-read', label: 'Export Conditional Access Policies', scope: 'Policy.Read.All', adminConsent: true },
          { id: 'mail-send', label: 'Send Mail as Signed-In User', scope: 'Mail.Send', adminConsent: false },
          { id: 'sites-sel', label: 'Granular SharePoint Site Access', scope: 'Sites.Selected', adminConsent: true },
        ];
        const chosen = GOAL_SCOPES.filter((g) => selectedGraphGoals.includes(g.id));
        const scopesStr = (chosen.length ? chosen : [GOAL_SCOPES[0]]).map((c) => `"${c.scope}"`).join(',');
        const mgCmd = `Connect-MgGraph -Scopes ${scopesStr} -NoWelcome`;
        const caJson = JSON.stringify(
          {
            displayName: 'ms365-help Zero Trust MFA Baseline',
            state: 'enabledForReportingButNotYetEnabled',
            conditions: {
              users: { includeUsers: ['All'], excludeUsers: ['<BreakGlass-ObjectId-1>', '<BreakGlass-ObjectId-2>'] },
              applications: { includeApplications: ['All'] },
              clientAppTypes: ['browser', 'mobileAppsAndDesktopClients'],
            },
            grantControls: { operator: 'OR', builtInControls: ['mfa', 'compliantDevice'] },
          },
          null,
          2
        );

        return (
          <section className="glass-card rounded-3xl p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <MsProductLogo product="graph" size={34} />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                  Microsoft Graph Scope &amp; Conditional Access Baseline Generator
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Pick exact tasks to generate least-privilege Connect-MgGraph OAuth scopes plus a break-glass safe Conditional Access JSON template.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {GOAL_SCOPES.map((g) => {
                const active = selectedGraphGoals.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setSelectedGraphGoals((prev) =>
                        prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                      )
                    }
                    className={`rounded-2xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                      active ? 'sky-pill-btn' : 'skeuo-well text-[var(--text-primary)]'
                    }`}
                  >
                    {g.label} ({g.scope})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="code-glass rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Generated PowerShell Graph Connect
                  </span>
                  <button
                    type="button"
                    onClick={() => copyVal('mgcmd', mgCmd)}
                    className="mint-pill-btn rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {copiedKey === 'mgcmd' ? strings.copied : 'Copy'}
                  </button>
                </div>
                <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-words">{mgCmd}</pre>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Admin Consent Required: {chosen.some((c) => c.adminConsent) ? 'Yes (Global/Cloud App Admin)' : 'User Consent Sufficient'}
                </div>
              </div>

              <div className="code-glass rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">
                    Report-Only Conditional Access JSON
                  </span>
                  <button
                    type="button"
                    onClick={() => copyVal('cajson', caJson)}
                    className="gold-pill-btn rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {copiedKey === 'cajson' ? strings.copied : 'Copy JSON'}
                  </button>
                </div>
                <pre className="font-mono text-[10px] text-[var(--text-primary)] overflow-x-auto max-h-48">{caJson}</pre>
              </div>
            </div>
          </section>
        );
      })()}

      {/* TOOL 11: M365 LICENSE MATCHER & QUOTA MATRIX */}
      {activeTool === 'licensing' && (() => {
        const needsP2 = licenseNeeds.includes('p2') || licenseNeeds.includes('purview-auto') || licenseNeeds.includes('teams-phone');
        const needsE3 = licenseNeeds.includes('100gb') || licenseNeeds.includes('over300');
        const recommendedPlan = needsP2
          ? { name: 'Microsoft 365 E5', price: '$57 / user / mo', badge: 'gold-accent-badge', why: 'Includes Entra ID P2 (Risk & PIM), Defender Plan 2 XDR, Auto-Labeling Purview & Full Teams Phone.' }
          : needsE3
          ? { name: 'Microsoft 365 E3', price: '$36 / user / mo', badge: 'sky-accent-badge', why: 'Supports >300 seats, 100 GB Exchange mailboxes, Unlimited Archive & Enterprise DLP.' }
          : licenseNeeds.length > 0
          ? { name: 'Microsoft 365 Business Premium', price: '$22 / user / mo', badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', why: 'Best value for <=300 seats: bundles Intune MDM, Conditional Access P1 & Defender for Business.' }
          : { name: 'Microsoft 365 Business Standard', price: '$12.50 / user / mo', badge: 'sky-accent-badge', why: 'Desktop Office apps + Teams + 50 GB Exchange + 1 TB OneDrive for SMBs.' };

        return (
          <section className="glass-card rounded-3xl p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <MsProductLogo product="m365" size={34} />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                  Microsoft 365 SKU Matcher &amp; Quota Comparator
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Select your mandatory tenant features below to compute the lowest-cost compliant Microsoft 365 license SKU.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ['intune', 'Intune MDM & Autopilot'],
                ['ca', 'Conditional Access MFA'],
                ['defender', 'Defender EDR & SafeLinks'],
                ['100gb', '100 GB Mailbox + Unlimited Archive'],
                ['over300', 'More than 300 Total Users'],
                ['p2', 'Entra ID P2 + PIM Just-in-Time'],
                ['purview-auto', 'Purview Auto-Labeling'],
                ['teams-phone', 'Full Teams Phone System'],
              ].map(([id, label]) => {
                const active = licenseNeeds.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setLicenseNeeds((prev) =>
                        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                      )
                    }
                    className={`rounded-2xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                      active ? 'mint-pill-btn' : 'skeuo-well text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="skeuo-well rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 border-emerald-500/25">
              <div className="space-y-1">
                <span className={`inline-block rounded-full px-3 py-0.5 text-[10px] font-extrabold ${recommendedPlan.badge}`}>
                  Best-Fit Microsoft 365 Plan
                </span>
                <div className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                  {recommendedPlan.name}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{recommendedPlan.why}</p>
              </div>
              <div className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-300">
                {recommendedPlan.price}
              </div>
            </div>

            <div className="overflow-x-auto skeuo-well rounded-2xl p-2">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead>
                  <tr className="border-b border-emerald-500/20 text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
                    <th className="py-2 px-3">Feature</th>
                    <th className="py-2 px-3">Basic</th>
                    <th className="py-2 px-3">Standard</th>
                    <th className="py-2 px-3 text-emerald-600 dark:text-emerald-300">Bus. Prem</th>
                    <th className="py-2 px-3">E3</th>
                    <th className="py-2 px-3 text-amber-600 dark:text-amber-300">E5</th>
                  </tr>
                </thead>
                <tbody>
                  {LICENSE_MATRIX.map((row) => (
                    <tr key={row.feature} className="border-b border-emerald-500/10">
                      <td className="py-2 px-3 font-bold text-[var(--text-primary)]">{row.feature}</td>
                      <td className="py-2 px-3 text-[var(--text-secondary)]">{row.basic}</td>
                      <td className="py-2 px-3 text-[var(--text-secondary)]">{row.standard}</td>
                      <td className="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-300">{row.premium}</td>
                      <td className="py-2 px-3 text-[var(--text-secondary)]">{row.e3}</td>
                      <td className="py-2 px-3 font-bold text-amber-700 dark:text-amber-300">{row.e5}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}

      {/* TOOL 12: MICROSOFT BUILD LIFECYCLE / END-OF-SUPPORT TRACKER */}
      {activeTool === 'lifecycle' && (() => {
        const LIFECYCLE_ITEMS = [
          { product: 'Windows 11 Enterprise 24H2', logo: 'windows' as const, status: 'Supported (Active)', endDate: 'Oct 12, 2027', action: 'Recommended corporate baseline build (Copilot+ & Wi-Fi 7 ready).' },
          { product: 'Windows 11 Enterprise 23H2', logo: 'windows' as const, status: 'Active → Migrate 24H2', endDate: 'Nov 10, 2026', action: 'Schedule Windows Update for Business feature rings toward 24H2/25H2.' },
          { product: 'Windows 10 Enterprise / Pro 22H2', logo: 'windows' as const, status: 'End of Support (ESU Paid Only)', endDate: 'Oct 14, 2025', action: 'Upgrade eligible hardware via Intune Autopilot or enroll in ESU.' },
          { product: 'Windows Server 2025 LTSC', logo: 'azure' as const, status: 'Mainstream Supported', endDate: 'Nov 14, 2034', action: 'Ideal for Hybrid Arc servers, SMB over QUIC & Delegated Managed Service Accounts.' },
          { product: 'Windows Server 2016 LTSC', logo: 'azure' as const, status: 'Extended Support Ending Soon', endDate: 'Jan 12, 2027', action: 'In-place upgrade to Server 2022/2025 or lift to Azure with free ESU.' },
          { product: 'Exchange Server Subscription Edition (SE)', logo: 'exchange' as const, status: 'Modern Lifecycle (Active)', endDate: 'Continuous Servicing', action: 'Mandatory in-place upgrade path from retiring Exchange 2016/2019 for hybrid recipients.' },
          { product: '.NET 8 LTS / .NET 10 LTS', logo: 'visualstudio' as const, status: 'Long-Term Support', endDate: 'Nov 10, 2026 / Nov 2028', action: 'Upgrade older .NET Core 3.1 / .NET 6 apps immediately in Azure App Service & Functions.' },
          { product: 'MSOnline & AzureAD PowerShell', logo: 'powershell' as const, status: 'Retired / Deprecated', endDate: 'Migrate Now', action: 'Replace scripts with Microsoft.Graph PowerShell SDK & Managed Identities.' },
        ].filter((i) =>
          !lifecycleQuery.trim()
            ? true
            : `${i.product} ${i.status} ${i.action}`.toLowerCase().includes(lifecycleQuery.trim().toLowerCase())
        );

        return (
          <section className="glass-card rounded-3xl p-5 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <MsProductLogo product="windows" size={34} />
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                    Microsoft Windows, Server, Exchange &amp; SDK Lifecycle Tracker
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Check End-of-Support deadlines and recommended Microsoft upgrade paths before compliance audits hit.
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={lifecycleQuery}
                onChange={(e) => setLifecycleQuery(e.target.value)}
                placeholder="Filter Windows, Server, .NET, Exchange..."
                className="skeuo-well w-full md:w-72 rounded-2xl px-4 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LIFECYCLE_ITEMS.map((item) => {
                const urgent = /ending|retired|end of support/i.test(item.status);
                return (
                  <div key={item.product} className="skeuo-well rounded-2xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <MsProductLogo product={item.logo} size={22} />
                        <div className="font-bold text-sm text-[var(--text-primary)]">{item.product}</div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${urgent ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300' : 'sky-accent-badge'}`}>
                        {item.endDate}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">{item.status}</div>
                    <p className="text-xs text-[var(--text-secondary)]">{item.action}</p>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* TOOL 7: SCRIPT, KQL & COPILOT PROMPT VAULT */}
      {activeTool === 'vault' && (
        <section className="space-y-5">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  Production Automation Vault
                </span>
                <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--text-primary)]">
                  PowerShell, Graph SDK, Azure CLI, Sentinel KQL &amp; Copilot Prompts
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Battle-tested scripts &amp; threat hunting queries ready to copy into your terminal or Sentinel workspace.
                </p>
              </div>
              <input
                type="text"
                value={vaultQuery}
                onChange={(e) => setVaultQuery(e.target.value)}
                placeholder="Filter scripts, KQL, BitLocker, FinOps..."
                className="skeuo-well w-full md:w-72 rounded-2xl px-4 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {vaultCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVaultCategory(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    vaultCategory === cat
                      ? 'gold-pill-btn'
                      : 'glass-card text-[var(--text-secondary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredVault.map((rec) => (
              <article key={rec.id} className="glass-card glass-3d-hover rounded-3xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="gold-accent-badge rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                      {rec.category} • {rec.language}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-extrabold text-[var(--text-primary)]">
                      {rec.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal(`vault-${rec.id}`, rec.code)}
                    className="mint-pill-btn shrink-0 flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                  >
                    {copiedKey === `vault-${rec.id}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === `vault-${rec.id}` ? strings.copied : 'Copy'}
                  </button>
                </div>

                <p className="text-xs text-[var(--text-secondary)]">{rec.purpose}</p>

                <pre className="code-glass rounded-2xl p-3.5 font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words overflow-x-auto">
                  {rec.code}
                </pre>

                <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  Note: {rec.safetyNote}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TOOL 8: LEAST-PRIVILEGE RBAC FINDER */}
      {activeTool === 'rbac' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                Zero Trust IAM Advisor
              </span>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--text-primary)]">
                Microsoft Least-Privilege RBAC Role Finder
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Never assign Global Administrator or Owner when a narrow built-in role fits. Search any task below.
              </p>
            </div>
            <input
              type="text"
              value={rbacQuery}
              onChange={(e) => setRbacQuery(e.target.value)}
              placeholder="Search role (Key Vault, MFA, billing)..."
              className="skeuo-well w-full md:w-88 rounded-2xl px-4 py-2.5 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRbac.map((r) => (
              <div key={r.id} className="skeuo-well rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-[var(--text-muted)]">
                  <span>{r.domain}</span>
                  <span className="text-rose-600 dark:text-rose-300">Avoid: {r.avoidRole}</span>
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{r.task}</div>
                <div className="inline-block rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1 font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  Use: {r.leastPrivilegeRole}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{r.reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTool === 'spfcheck' && <SpfLookupTool copiedKey={copiedKey} onCopy={copyVal} />}
      {activeTool === 'errordecoder' && <ErrorCodeTool copiedKey={copiedKey} onCopy={copyVal} />}
      {activeTool === 'win32' && <Win32PackagerTool copiedKey={copiedKey} onCopy={copyVal} />}
      {activeTool === 'qosplanner' && <TeamsQosPlannerTool copiedKey={copiedKey} onCopy={copyVal} />}
      {activeTool === 'catemplate' && <CaPolicyBuilderTool copiedKey={copiedKey} onCopy={copyVal} />}
      {activeTool === 'encoder' && <BreakGlassEncoderTool copiedKey={copiedKey} onCopy={copyVal} />}
        </div>
      </div>
    </div>
  );
}
