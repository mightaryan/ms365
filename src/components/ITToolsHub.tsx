import { useEffect, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Fingerprint,
  Globe,
  KeyRound,
  Network,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { AUTOMATION_VAULT, RBAC_LEAST_PRIVILEGE_MAP } from '../data/msArsenal';
import type { UIStrings } from '../i18n/translations';
import { MsProductLogo } from './MicrosoftLogos';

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

interface NetworkTestResult {
  ok: boolean;
  reachableCount: number;
  totalCount: number;
  avgLatencyMs: number;
  endpoints: {
    id: string;
    name: string;
    host: string;
    category: string;
    resolvedIp: string | null;
    httpStatus: number;
    latencyMs: number;
    reachable: boolean;
    quality: string;
  }[];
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
    'tenantid' | 'myip' | 'network' | 'dns' | 'jwt' | 'vault' | 'rbac' | 'utilities'
  >('tenantid');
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

  // 3. Network Test state
  const [netLoading, setNetLoading] = useState(false);
  const [netResult, setNetResult] = useState<NetworkTestResult | null>(null);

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

  async function runNetworkTest() {
    setNetLoading(true);
    try {
      const r = await fetch('/api/tools/networktest');
      const data = (await r.json()) as NetworkTestResult;
      setNetResult(data);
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
    { id: 'network', label: 'M365 Network Test', sub: '8 Endpoint Latency', icon: Network },
    { id: 'dns', label: 'Live MX / SPF / DKIM', sub: 'Mail Health Audit', icon: Server },
    { id: 'jwt', label: 'Entra JWT Decoder', sub: 'Local Claims Reader', icon: KeyRound },
    { id: 'vault', label: 'Scripts, KQL & Copilot', sub: '17 Ready Recipes', icon: Terminal },
    { id: 'rbac', label: 'Least-Privilege RBAC', sub: 'Zero Trust Role Guide', icon: ShieldCheck },
    { id: 'utilities', label: 'CIDR, GUID & Portals', sub: 'Subnet & Admin Links', icon: Wrench },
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

      {/* TOOL 3: MICROSOFT CLOUD NETWORK & LATENCY TEST */}
      {activeTool === 'network' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MsProductLogo product="azure" size={34} />
              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  Microsoft 365 &amp; Azure Cloud Connectivity Test
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Probes DNS resolution, TLS/HTTP reachability, and latency across 8 core Microsoft cloud endpoints.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={runNetworkTest}
              disabled={netLoading}
              className="mint-pill-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${netLoading ? 'animate-spin' : ''}`} />
              {netLoading ? 'Probing Endpoints...' : 'Run Live Network Test'}
            </button>
          </div>

          {netResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 text-emerald-700 dark:text-emerald-300">
                  Reachable: {netResult.reachableCount} / {netResult.totalCount} Microsoft Endpoints
                </span>
                <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-3.5 py-1.5 text-sky-700 dark:text-sky-300">
                  Average Round-Trip: {netResult.avgLatencyMs} ms
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {netResult.endpoints.map((ep) => (
                  <div
                    key={ep.id}
                    className="rounded-2xl border border-emerald-500/18 bg-white/70 dark:bg-emerald-950/35 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        {ep.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                          ep.reachable
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {ep.reachable ? `${ep.latencyMs}ms` : 'FAIL'}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">{ep.name}</div>
                    <div className="font-mono text-[11px] text-sky-700 dark:text-sky-300 truncate">
                      {ep.host}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                      <span>IP: {ep.resolvedIp || 'N/A'}</span>
                      <span>HTTP {ep.httpStatus || 'ERR'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* M365 & Teams Firewall Reference */}
          <div className="rounded-2xl border border-emerald-500/18 bg-emerald-500/8 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300">Teams Real-Time Media (UDP)</div>
              <p className="mt-1 text-[var(--text-secondary)]">
                Allow outbound <strong>UDP 3478–3481</strong> to <code className="font-mono">13.107.64.0/18</code>, <code className="font-mono">52.112.0.0/14</code>, <code className="font-mono">52.122.0.0/15</code> bypassing VPN proxy for crisp calls.
              </p>
            </div>
            <div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300">M365 Optimize / Allow Core (TCP)</div>
              <p className="mt-1 text-[var(--text-secondary)]">
                Allow outbound <strong>TCP 443 &amp; 80</strong> to <code className="font-mono">*.office.com</code>, <code className="font-mono">*.office365.com</code>, <code className="font-mono">login.microsoftonline.com</code>, and <code className="font-mono">*.microsoftonline.com</code>.
              </p>
            </div>
            <div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300">Intune &amp; Autopilot Endpoints</div>
              <p className="mt-1 text-[var(--text-secondary)]">
                Whitelist <code className="font-mono">*.manage.microsoft.com</code>, <code className="font-mono">ztd.dds.microsoft.com</code>, and <code className="font-mono">cs.dds.microsoft.com</code> without SSL inspection.
              </p>
            </div>
          </div>
        </section>
      )}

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
        </div>
      </div>
    </div>
  );
}
