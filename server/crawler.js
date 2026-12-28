import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';
import {
  BASELINE_DEPRECATIONS,
  BASELINE_GUIDELINES,
  BASELINE_HEALTH_ITEMS,
  BASELINE_JOBS,
  BASELINE_LEARN_ARTICLES,
  BASELINE_ROADMAPS,
} from './baselines.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(__dirname, '..', 'data');
export const CACHE_PATH = path.join(DATA_DIR, 'autopilot-cache.json');
const TMP_CACHE_PATH = path.join(os.tmpdir(), 'ms365-autopilot-cache.json');

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

function stripHtml(input = '') {
  return String(input)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return code === 10 || code === 13 ? ' ' : String.fromCodePoint(code);
    })
    .replace(/&#(\d+);/gi, (_, dec) => {
      const code = parseInt(dec, 10);
      return code === 10 || code === 13 ? ' ' : String.fromCodePoint(code);
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&hellip;/gi, '…')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(str, max = 220) {
  const clean = stripHtml(str);
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + '…';
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      text,
      latencyMs: Date.now() - started,
    };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeRssItems(xmlText) {
  try {
    const parsed = xmlParser.parse(xmlText);
    const channel = parsed?.rss?.channel || parsed?.feed;
    if (!channel) return [];
    const rawItems = channel.item || channel.entry || [];
    return Array.isArray(rawItems) ? rawItems : [rawItems];
  } catch {
    return [];
  }
}

function inferWorkload(text = '') {
  const t = text.toLowerCase();
  if (t.includes('exchange') || t.includes('mail') || t.includes('outlook')) return { service: 'Exchange Online', workloadKey: 'exchange' };
  if (t.includes('teams')) return { service: 'Microsoft Teams', workloadKey: 'teams' };
  if (t.includes('entra') || t.includes('active directory') || t.includes('identity') || t.includes('auth')) return { service: 'Microsoft Entra ID', workloadKey: 'entra' };
  if (t.includes('intune') || t.includes('autopilot') || t.includes('endpoint')) return { service: 'Microsoft Intune', workloadKey: 'intune' };
  if (t.includes('sharepoint') || t.includes('onedrive')) return { service: 'SharePoint & OneDrive', workloadKey: 'sharepoint' };
  if (t.includes('copilot') || t.includes('openai')) return { service: 'Microsoft Copilot & AI', workloadKey: 'copilot' };
  return { service: 'Azure Global Cloud', workloadKey: 'azure' };
}

function inferProductKey(text = '') {
  const t = text.toLowerCase();
  if (t.includes('linkedin')) return 'linkedin';
  if (t.includes('copilot')) return 'copilot';
  if (t.includes('openai') || t.includes('ai foundry')) return 'openai';
  if (t.includes('fabric') || t.includes('onelake')) return 'fabric';
  if (t.includes('sentinel')) return 'sentinel';
  if (t.includes('kubernetes') || t.includes('aks')) return 'aks';
  if (t.includes('azure arc')) return 'arc';
  if (t.includes('github')) return 'github';
  if (t.includes('surface')) return 'surface';
  if (t.includes('windows')) return 'windows';
  if (t.includes('teams')) return 'teams';
  if (t.includes('outlook')) return 'outlook';
  if (t.includes('exchange') || t.includes('mail')) return 'exchange';
  if (t.includes('entra') || t.includes('identity') || t.includes('conditional access')) return 'entra';
  if (t.includes('intune') || t.includes('autopilot')) return 'intune';
  if (t.includes('sharepoint')) return 'sharepoint';
  if (t.includes('onedrive')) return 'onedrive';
  if (t.includes('defender') || t.includes('security') || t.includes('threat')) return 'defender';
  if (t.includes('purview') || t.includes('compliance')) return 'purview';
  if (t.includes('power bi')) return 'powerbi';
  if (t.includes('power automate') || t.includes('power platform') || t.includes('power apps')) return 'powerplatform';
  if (t.includes('powershell')) return 'powershell';
  if (t.includes('graph')) return 'graph';
  if (t.includes('azure')) return 'azure';
  return 'm365';
}

function inferTenantCategory(title = '', summary = '', products = []) {
  const t = `${title} ${summary} ${products.join(' ')}`.toLowerCase();
  if (t.includes('tenant') || t.includes('domain') || t.includes('dns') || t.includes('onboard') || t.includes('license') || t.includes('m365 admin')) {
    return 'Tenant Onboarding & DNS';
  }
  if (t.includes('entra') || t.includes('identity') || t.includes('conditional access') || t.includes('mfa') || t.includes('rbac') || t.includes('zero trust')) {
    return 'Entra ID & Zero Trust';
  }
  if (t.includes('exchange') || t.includes('mail') || t.includes('outlook') || t.includes('dkim') || t.includes('spf')) {
    return 'Exchange & Mail Flow';
  }
  if (t.includes('intune') || t.includes('autopilot') || t.includes('endpoint') || t.includes('windows 11') || t.includes('mdm') || t.includes('device')) {
    return 'Intune & Autopilot';
  }
  if (t.includes('teams') || t.includes('sharepoint') || t.includes('onedrive') || t.includes('viva')) {
    return 'Teams & SharePoint';
  }
  if (t.includes('defender') || t.includes('purview') || t.includes('sentinel') || t.includes('security') || t.includes('dlp') || t.includes('compliance')) {
    return 'Defender & Purview';
  }
  if (t.includes('copilot') || t.includes('openai') || t.includes('ai ') || t.includes('foundry') || t.includes('machine learning')) {
    return 'Copilot & Microsoft AI';
  }
  return 'Azure Governance & Networking';
}

function inferCertMatch(title = '', dept = '') {
  const text = `${title} ${dept}`.toLowerCase();
  const certs = [];
  if (text.includes('architect') || text.includes('azure') || text.includes('cloud') || text.includes('infrastructure')) certs.push('AZ-305');
  if (text.includes('ai') || text.includes('machine learning') || text.includes('copilot') || text.includes('llm')) certs.push('AI-102');
  if (text.includes('security') || text.includes('defender') || text.includes('entra') || text.includes('zero trust')) certs.push('SC-100');
  if (text.includes('365') || text.includes('teams') || text.includes('exchange') || text.includes('intune') || text.includes('workplace')) certs.push('MS-102');
  if (text.includes('devops') || text.includes('sre') || text.includes('reliability') || text.includes('kubernetes')) certs.push('AZ-400');
  if (text.includes('data') || text.includes('fabric') || text.includes('sql')) certs.push('DP-700');
  if (certs.length === 0) certs.push('AZ-104');
  return certs.slice(0, 2);
}

export async function readCache() {
  for (const p of [TMP_CACHE_PATH, CACHE_PATH]) {
    try {
      const raw = await fs.readFile(p, 'utf8');
      return JSON.parse(raw);
    } catch {
      // try next path
    }
  }
  return null;
}

async function crawlAzureHealth(telemetry) {
  const url = 'https://azurestatuscdn.azureedge.net/en-us/status/feed/';
  try {
    const res = await fetchWithTimeout(url, {
      headers: { 'User-Agent': 'MS365-Help-Autopilot/2.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rssItems = normalizeRssItems(res.text);
    const liveItems = rssItems.slice(0, 12).map((item, idx) => {
      const title = stripHtml(item.title || 'Azure Service Event');
      const desc = truncate(item.description || item['content:encoded'] || '', 260);
      const { service, workloadKey } = inferWorkload(`${title} ${desc}`);
      const isResolved = /resolved|mitigated|restored/i.test(`${title} ${desc}`);
      const isIncident = /outage|incident|unavailable|error/i.test(`${title} ${desc}`);
      return {
        id: `AZ-RSS-${idx + 1}`,
        kind: isResolved ? 'healthy' : isIncident ? 'incident' : 'degradation',
        service,
        workloadKey,
        severity: isResolved ? 'Low' : isIncident ? 'High' : 'Medium',
        status: isResolved ? 'Resolved / Healthy' : isIncident ? 'Active Incident' : 'Service Degradation',
        title,
        simpleExplanation: desc || 'Live event reported on the official Azure Status feed.',
        adminAction: 'Review Azure Service Health blade for affected subscription resources and configure automated alert webhooks.',
        diagnosticCmd: 'az resource list --query "[?provisioningState!=\'Succeeded\']" -o table',
        etaNextUpdate: 'Updated automatically via hourly Azure Status RSS crawl',
        etaMinutes: 60,
        affectedRegions: ['Azure Public Cloud'],
        affectedUsersEstimate: 'Check regional Azure Status details',
        startedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'Live Azure Status RSS',
        url: item.link || 'https://azure.status.microsoft/en-us/status',
      };
    });

    telemetry.push({
      id: 'azure-status-rss',
      name: 'Azure Service Status RSS',
      url,
      status: 'live',
      httpStatus: res.status,
      count: liveItems.length,
      latencyMs: res.latencyMs,
      fetchedAt: new Date().toISOString(),
      note: liveItems.length === 0 ? '200 OK — 0 active Azure outages reported globally' : `${liveItems.length} active items parsed`,
    });

    return [...liveItems, ...BASELINE_HEALTH_ITEMS];
  } catch (err) {
    telemetry.push({
      id: 'azure-status-rss',
      name: 'Azure Service Status RSS',
      url,
      status: 'fallback',
      httpStatus: 0,
      count: BASELINE_HEALTH_ITEMS.length,
      latencyMs: 0,
      fetchedAt: new Date().toISOString(),
      note: `Fallback cache (${err.message})`,
    });
    return BASELINE_HEALTH_ITEMS;
  }
}

async function crawlRoadmaps(telemetry, prevCache) {
  const items = [];

  const m365Url = 'https://www.microsoft.com/releasecommunications/api/v1/m365';
  try {
    const res = await fetchWithTimeout(m365Url, {
      headers: { 'User-Agent': 'MS365-Help-Autopilot/2.0', Accept: 'application/json' },
    }, 15000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = JSON.parse(res.text);
    const list = Array.isArray(parsed) ? parsed : [];
    list.sort((a, b) => new Date(b.modified || b.created || 0).getTime() - new Date(a.modified || a.created || 0).getTime());

    const m365Mapped = list.slice(0, 350).map((r) => {
      const products = (r.tagsContainer?.products || []).map((p) => p.tagName).filter(Boolean);
      const platforms = (r.tagsContainer?.platforms || []).map((p) => p.tagName).filter(Boolean);
      return {
        id: `M365-${r.id}`,
        suite: 'Microsoft 365',
        product: products[0] || 'Microsoft 365',
        status: r.status || r.publicRoadmapStatus || 'In development',
        title: stripHtml(r.title || 'Microsoft 365 Roadmap Update'),
        summary: truncate(r.description || '', 230),
        rolloutDate: r.publicDisclosureAvailabilityDate || r.publicPreviewDate || 'TBD',
        modifiedAt: r.modified || r.created || new Date().toISOString(),
        tags: [...products.slice(0, 2), ...platforms.slice(0, 1)].filter(Boolean),
        url: r.moreInfoLink || `https://www.microsoft.com/en-us/microsoft-365/roadmap?featureid=${r.id}`,
      };
    });
    items.push(...m365Mapped);
    telemetry.push({
      id: 'm365-roadmap-api',
      name: 'Microsoft 365 Roadmap API',
      url: m365Url,
      status: 'live',
      httpStatus: res.status,
      count: m365Mapped.length,
      latencyMs: res.latencyMs,
      fetchedAt: new Date().toISOString(),
      note: `${list.length} total official M365 items indexed; top ${m365Mapped.length} newest active`,
    });
  } catch (err) {
    const prevM365 = (prevCache?.roadmaps || []).filter((r) => r.suite === 'Microsoft 365');
    items.push(...(prevM365.length ? prevM365 : BASELINE_ROADMAPS.filter((r) => r.suite === 'Microsoft 365')));
    telemetry.push({
      id: 'm365-roadmap-api',
      name: 'Microsoft 365 Roadmap API',
      url: m365Url,
      status: 'fallback',
      httpStatus: 0,
      count: prevM365.length,
      latencyMs: 0,
      fetchedAt: new Date().toISOString(),
      note: `Fallback (${err.message})`,
    });
  }

  const azUrl = 'https://www.microsoft.com/releasecommunications/api/v2/azure';
  try {
    const res = await fetchWithTimeout(azUrl, {
      headers: { 'User-Agent': 'MS365-Help-Autopilot/2.0', Accept: 'application/json' },
    }, 15000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = JSON.parse(res.text);
    const list = Array.isArray(parsed?.value) ? parsed.value : [];
    list.sort((a, b) => new Date(b.modified || b.created || 0).getTime() - new Date(a.modified || a.created || 0).getTime());

    const azMapped = list.slice(0, 100).map((r) => {
      const prod = r.products?.[0] || r.productCategories?.[0] || 'Azure Cloud';
      const rawStatus = r.status || 'Active';
      const normalizedStatus =
        /preview/i.test(rawStatus) ? 'In development' :
        /launched|ga|general/i.test(rawStatus) ? 'Launched' :
        /retire|deprecat/i.test(rawStatus) ? 'Retirement Notice' : 'Rolling out';

      return {
        id: `AZ-${r.id}`,
        suite: 'Azure',
        product: prod,
        status: normalizedStatus,
        title: stripHtml(r.title || 'Azure Update'),
        summary: truncate(r.description || '', 230),
        rolloutDate: r.generalAvailabilityDate || r.previewAvailabilityDate || 'Active',
        modifiedAt: r.modified || r.created || new Date().toISOString(),
        tags: [...(r.productCategories || []).slice(0, 2), ...(r.tags || []).slice(0, 1)].filter(Boolean),
        url: `https://azure.microsoft.com/en-us/updates/?id=${encodeURIComponent(r.id)}`,
      };
    });
    items.push(...azMapped);
    telemetry.push({
      id: 'azure-updates-api',
      name: 'Azure Updates & Roadmap v2',
      url: azUrl,
      status: 'live',
      httpStatus: res.status,
      count: azMapped.length,
      latencyMs: res.latencyMs,
      fetchedAt: new Date().toISOString(),
      note: `${azMapped.length} newest Azure roadmap & GA updates synced`,
    });
  } catch (err) {
    const prevAz = (prevCache?.roadmaps || []).filter((r) => r.suite === 'Azure');
    items.push(...(prevAz.length ? prevAz : BASELINE_ROADMAPS.filter((r) => r.suite === 'Azure')));
    telemetry.push({
      id: 'azure-updates-api',
      name: 'Azure Updates & Roadmap v2',
      url: azUrl,
      status: 'fallback',
      httpStatus: 0,
      count: prevAz.length,
      latencyMs: 0,
      fetchedAt: new Date().toISOString(),
      note: `Fallback (${err.message})`,
    });
  }

  items.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
  return items;
}

async function crawlLearnAndTenantArticles(telemetry, prevCache) {
  const url = 'https://learn.microsoft.com/api/catalog/?locale=en-us&type=certifications,learningPaths,modules';
  try {
    const res = await fetchWithTimeout(url, {
      headers: { 'User-Agent': 'MS365-Help-Autopilot/2.0', Accept: 'application/json' },
    }, 18000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = JSON.parse(res.text);
    const certs = Array.isArray(parsed.certifications) ? parsed.certifications : [];
    const learningPaths = Array.isArray(parsed.learningPaths) ? parsed.learningPaths : [];
    const modules = Array.isArray(parsed.modules) ? parsed.modules : [];

    const featuredCertUids = [
      'certification.azure-solutions-architect',
      'certification.azure-administrator',
      'certification.m365-administrator-expert',
      'certification.cybersecurity-architect-expert',
      'certification.azure-ai-engineer',
      'certification.devops-engineer',
    ];
    const featuredCerts = certs
      .filter((c) => featuredCertUids.includes(c.uid) || /solutions architect|administrator|cybersecurity|ai engineer/i.test(c.title || ''))
      .slice(0, 16)
      .map((c) => ({
        uid: c.uid,
        title: stripHtml(c.title),
        subtitle: truncate(c.subtitle || '', 200),
        type: c.certification_type || 'role-based',
        levels: c.levels || [],
        roles: c.roles || [],
        exams: c.exams || [],
        url: c.url || 'https://learn.microsoft.com/en-us/credentials/',
        lastModified: c.last_modified || new Date().toISOString(),
      }));

    // Score modules & learning paths around Tenant Setup, M365 Admin, Entra ID, Intune, Exchange, Teams, Security, Copilot & Azure Governance
    const tenantKeywords = [
      'tenant', 'microsoft 365', 'm365', 'entra', 'active directory', 'conditional access',
      'intune', 'autopilot', 'exchange', 'teams', 'sharepoint', 'onedrive', 'defender',
      'purview', 'copilot', 'governance', 'powershell', 'graph', 'azure', 'security',
      'identity', 'endpoint', 'compliance', 'migration', 'hybrid', 'architect',
    ];

    const combinedPool = [
      ...learningPaths.map((lp) => ({ ...lp, _kind: 'Learning Path' })),
      ...modules.map((m) => ({ ...m, _kind: 'Module' })),
    ];

    const scored = combinedPool
      .map((item) => {
        const hay = `${item.title || ''} ${item.summary || ''} ${(item.products || []).join(' ')} ${(item.roles || []).join(' ')}`.toLowerCase();
        let score = 0;
        for (const kw of tenantKeywords) {
          if (hay.includes(kw)) score += kw.length > 6 ? 3 : 2;
        }
        if ((item.roles || []).some((r) => /administrator|architect|security/i.test(r))) score += 4;
        const modTs = new Date(item.last_modified || 0).getTime();
        return { item, score, modTs };
      })
      .filter((x) => x.score >= 3)
      .sort((a, b) => b.score - a.score || b.modTs - a.modTs);

    // Deduplicate tenant articles cleanly by UID and normalized title
    const seenArticleTitles = new Set();
    const mappedTenantArticles = scored
      .filter(({ item }) => {
        const key = stripHtml(item.title).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 56);
        if (!key || seenArticleTitles.has(key)) return false;
        seenArticleTitles.add(key);
        return true;
      })
      .slice(0, 500)
      .map(({ item }) => {
      const title = stripHtml(item.title);
      const summary = truncate(item.summary || '', 210);
      const products = (item.products || ['Microsoft 365']).slice(0, 3);
      return {
        uid: item.uid,
        kind: item._kind,
        category: inferTenantCategory(title, summary, products),
        productKey: inferProductKey(`${title} ${products.join(' ')}`),
        title,
        summary,
        durationMinutes: item.duration_in_minutes || 40,
        level: (item.levels && item.levels[0]) || 'Intermediate',
        roles: item.roles || ['Administrator', 'Solution Architect'],
        products,
        url: item.url || 'https://learn.microsoft.com/en-us/training/',
        lastModified: item.last_modified || new Date().toISOString(),
      };
    });

    const seenModTitles = new Set();
    const recentModules = [...modules]
      .sort((a, b) => new Date(b.last_modified || 0).getTime() - new Date(a.last_modified || 0).getTime())
      .filter((m) => {
        const key = stripHtml(m.title).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 56);
        if (!key || seenModTitles.has(key)) return false;
        seenModTitles.add(key);
        return true;
      })
      .slice(0, 48)
      .map((m) => ({
        uid: m.uid,
        title: stripHtml(m.title),
        summary: truncate(m.summary || '', 190),
        durationMinutes: m.duration_in_minutes || 35,
        level: (m.levels && m.levels[0]) || 'Intermediate',
        roles: m.roles || ['Administrator', 'Solution Architect'],
        products: (m.products || ['Azure']).slice(0, 3),
        url: m.url || 'https://learn.microsoft.com/en-us/training/',
        lastModified: m.last_modified || new Date().toISOString(),
      }));

    telemetry.push({
      id: 'ms-learn-catalog',
      name: 'Microsoft Learn Catalog API (200+ Tenant Articles)',
      url,
      status: 'live',
      httpStatus: res.status,
      count: mappedTenantArticles.length,
      latencyMs: res.latencyMs,
      fetchedAt: new Date().toISOString(),
      note: `${mappedTenantArticles.length} curated tenant/admin articles crawled from ${modules.length} modules & ${learningPaths.length} paths`,
    });

    return {
      certifications: featuredCerts,
      articles: recentModules.length ? recentModules : BASELINE_LEARN_ARTICLES,
      tenantArticles: mappedTenantArticles,
    };
  } catch (err) {
    telemetry.push({
      id: 'ms-learn-catalog',
      name: 'Microsoft Learn Catalog API (200+ Tenant Articles)',
      url,
      status: 'fallback',
      httpStatus: 0,
      count: prevCache?.learn?.tenantArticles?.length || BASELINE_LEARN_ARTICLES.length,
      latencyMs: 0,
      fetchedAt: new Date().toISOString(),
      note: `Fallback (${err.message})`,
    });
    return {
      certifications: prevCache?.learn?.certifications || [],
      articles: prevCache?.learn?.articles || BASELINE_LEARN_ARTICLES,
      tenantArticles: prevCache?.learn?.tenantArticles || [],
    };
  }
}

async function crawlMicrosoftNewsAndDeprecations(telemetry) {
  const feeds = [
    {
      id: 'ms-official-blog',
      name: 'Microsoft Official & AI Blog RSS',
      url: 'https://blogs.microsoft.com/feed/',
      category: 'Copilot & AI',
    },
    {
      id: 'ms-news-center',
      name: 'Microsoft News Center RSS',
      url: 'https://news.microsoft.com/source/feed/',
      category: 'Microsoft AI & Innovation',
    },
    {
      id: 'windows-blog',
      name: 'Windows & Surface Product Blog RSS',
      url: 'https://blogs.windows.com/feed/',
      category: 'Product Launches',
    },
    {
      id: 'm365-blog',
      name: 'Microsoft 365 Official Blog RSS',
      url: 'https://www.microsoft.com/en-us/microsoft-365/blog/feed/',
      category: 'Microsoft 365 & Copilot',
    },
    {
      id: 'ms-security-blog',
      name: 'Microsoft Security & Defender RSS',
      url: 'https://www.microsoft.com/en-us/security/blog/feed/',
      category: 'Security & Zero Trust',
    },
    {
      id: 'm365-dev-blog',
      name: 'Microsoft 365 Dev & Copilot Extensions RSS',
      url: 'https://devblogs.microsoft.com/microsoft365dev/feed/',
      category: 'Developer & Extensions',
    },
    {
      id: 'techcommunity-blog',
      name: 'Microsoft TechCommunity IT Pro RSS',
      url: 'https://techcommunity.microsoft.com/t5/s/gxcuf89792/rss/Community?interaction.style=blog',
      category: 'IT Pro & Tenant Ops',
    },
    {
      id: 'graph-changelog',
      name: 'Microsoft Graph Changelog RSS',
      url: 'https://developer.microsoft.com/en-us/graph/changelog/rss',
      category: 'Microsoft Graph API',
    },
    {
      id: 'powershell-blog',
      name: 'PowerShell Engineering RSS',
      url: 'https://devblogs.microsoft.com/powershell/feed/',
      category: 'PowerShell & CLI',
    },
    {
      id: 'linkedin-ms-posts',
      name: 'LinkedIn Microsoft AI & Azure Posts',
      url: 'https://news.google.com/rss/search?q=site:linkedin.com/posts+Microsoft+Copilot+Azure+when:30d&hl=en-US&gl=US&ceid=US:en',
      category: 'LinkedIn • Microsoft',
    },
    {
      id: 'linkedin-ms-pulse',
      name: 'LinkedIn Microsoft Briefings & Articles',
      url: 'https://news.google.com/rss/search?q=site:linkedin.com/pulse+Microsoft+Azure+Copilot+when:60d&hl=en-US&gl=US&ceid=US:en',
      category: 'LinkedIn • Microsoft',
    },
  ];

  const liveNews = [];
  const liveDeprecations = [];

  await Promise.all(
    feeds.map(async (f) => {
      try {
        const res = await fetchWithTimeout(f.url, {
          headers: { 'User-Agent': 'MS365-Help-Autopilot/2.0' },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rssItems = normalizeRssItems(res.text).slice(0, 12);
        for (const it of rssItems) {
          const title = stripHtml(it.title || '');
          if (!title || /^(sign in|log in|join linkedin)/i.test(title)) continue;
          const desc = truncate(it.description || it['content:encoded'] || '', 220);
          const pub = it.pubDate || it.published ? new Date(it.pubDate || it.published).toISOString() : new Date().toISOString();
          const link = typeof it.link === 'string' ? it.link : it.link?.['@_href'] || f.url;
          const productKey = inferProductKey(`${title} ${desc} ${f.category}`);
          const uniqueHash = crypto.createHash('sha1').update(`${f.id}|${link}|${title}`).digest('hex').slice(0, 14);
          liveNews.push({
            id: `${f.id}-${uniqueHash}`,
            source: f.name,
            category: f.category,
            productKey,
            title,
            summary: desc,
            publishedAt: pub,
            url: link,
          });

          if (/deprecat|retir|remov|breaking|end of support|sunset/i.test(`${title} ${desc}`)) {
            liveDeprecations.push({
              id: `live-dep-${uniqueHash.slice(0, 10)}`,
              category: f.category,
              severity: 'Medium',
              status: 'Live Changelog Notice',
              deadline: new Date(pub).toISOString().slice(0, 10),
              title,
              simpleExplanation: desc,
              deprecatedCommand: 'See changelog item for affected Graph/PowerShell endpoint',
              replacementCommand: 'Use latest v1.0 / Az / Microsoft.Graph module release',
              migrationSteps: [
                'Review official Microsoft changelog notice linked below',
                'Test against non-production tenant before rollout',
              ],
              learnUrl: link,
            });
          }
        }
        telemetry.push({
          id: f.id,
          name: f.name,
          url: f.url,
          status: 'live',
          httpStatus: res.status,
          count: rssItems.length,
          latencyMs: res.latencyMs,
          fetchedAt: new Date().toISOString(),
          note: `${rssItems.length} recent dispatches synced`,
        });
      } catch (err) {
        telemetry.push({
          id: f.id,
          name: f.name,
          url: f.url,
          status: 'fallback',
          httpStatus: 0,
          count: 0,
          latencyMs: 0,
          fetchedAt: new Date().toISOString(),
          note: `Skipped (${err.message})`,
        });
      }
    })
  );

  liveNews.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Enforce zero duplicacy across all RSS & LinkedIn feeds (by canonical URL + normalized headline slug)
  const seenUrls = new Set();
  const seenTitles = new Set();
  const uniqueNews = liveNews.filter((item) => {
    const cleanUrl = String(item.url || '').split('?')[0].replace(/\/+$/, '').toLowerCase();
    const cleanTitle = String(item.title || '')
      .replace(/\s*[-–|]\s*(LinkedIn|Microsoft.*)$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 52);
    if (!cleanTitle || seenTitles.has(cleanTitle) || (cleanUrl && seenUrls.has(cleanUrl))) {
      return false;
    }
    seenTitles.add(cleanTitle);
    if (cleanUrl) seenUrls.add(cleanUrl);
    return true;
  });

  const seenDepTitles = new Set();
  const uniqueDeprecations = [...liveDeprecations.slice(0, 12), ...BASELINE_DEPRECATIONS].filter((d) => {
    const k = String(d.title || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 52);
    if (!k || seenDepTitles.has(k)) return false;
    seenDepTitles.add(k);
    return true;
  });

  return {
    news: uniqueNews.slice(0, 120),
    deprecations: uniqueDeprecations,
  };
}

async function crawlJobs24h(telemetry, prevCache) {
  const baseUrl = 'https://apply.careers.microsoft.com/api/pcsx/search?domain=microsoft.com&query=&sort_by=timestamp';
  const collected = [];
  let totalCount = 0;
  let lastHttpStatus = 0;
  let totalLatency = 0;

  try {
    // Respectful pacing prevents WAF 429; if a subsequent page throttles, keep already-fetched live pages
    for (const start of [0, 10, 20]) {
      if (start > 0) {
        await new Promise((r) => setTimeout(r, 1400));
      }
      const url = `${baseUrl}&start=${start}`;
      const res = await fetchWithTimeout(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'application/json, text/plain, */*',
          Referer: 'https://apply.careers.microsoft.com/careers',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      }, 10000);
      totalLatency += res.latencyMs;
      if (!res.ok) {
        if (collected.length > 0) break;
        lastHttpStatus = res.status;
        throw new Error(`HTTP ${res.status}`);
      }
      lastHttpStatus = res.status;
      const json = JSON.parse(res.text);
      totalCount = json?.data?.count || totalCount;
      const positions = json?.data?.positions || [];
      for (const p of positions) {
        collected.push(p);
      }
      if (positions.length < 10) break;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const mapped = collected.map((p) => {
      const ts = p.postedTs || p.creationTs || nowSec;
      const diffSec = Math.max(60, nowSec - ts);
      const hoursAgo = Math.max(0, Math.round((diffSec / 3600) * 10) / 10);
      const minsAgo = Math.max(1, Math.round(diffSec / 60));
      const locList = p.standardizedLocations?.length ? p.standardizedLocations : p.locations || ['Global'];
      const workModeRaw = (p.workLocationOption || 'hybrid').toLowerCase();
      const workMode = workModeRaw === 'remote' ? 'Remote' : workModeRaw === 'onsite' ? 'Onsite' : 'Hybrid';
      return {
        id: String(p.displayJobId || p.id),
        title: p.name || 'Microsoft Role',
        department: p.department || 'Microsoft Engineering',
        location: locList[0] || 'Global',
        allLocations: locList,
        workMode,
        hoursAgo,
        minutesAgo: minsAgo,
        within24h: diffSec <= 86400,
        postedAt: new Date(ts * 1000).toISOString(),
        certMatch: inferCertMatch(p.name, p.department),
        level: p.isHot ? 'Priority Hiring' : 'Full-Time Microsoft',
        summary: `${p.department || 'Microsoft'} opening in ${locList[0] || 'Global'} (${workMode}). Directly crawled from Microsoft Careers Portal.`,
        url: p.positionUrl ? `https://apply.careers.microsoft.com${p.positionUrl}` : `https://apply.careers.microsoft.com/careers/job/${p.id}`,
        source: 'Live Microsoft Careers API',
      };
    });

    // Merge fresh live openings with recent cached entries (keeping up to 60 unique roles)
    const prevRecent = (prevCache?.jobs?.items || []).map((j) => {
      const diffSec = Math.max(60, Math.floor((Date.now() - new Date(j.postedAt).getTime()) / 1000));
      return {
        ...j,
        hoursAgo: Math.max(0, Math.round((diffSec / 3600) * 10) / 10),
        minutesAgo: Math.max(1, Math.round(diffSec / 60)),
        within24h: diffSec <= 86400,
      };
    });

    const dedup = Array.from(new Map([...prevRecent, ...mapped].map((j) => [j.id, j])).values())
      .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
      .slice(0, 60);

    const last24hCount = dedup.filter((j) => j.within24h).length;
    telemetry.push({
      id: 'ms-careers-24h',
      name: 'Microsoft Careers 24h Portal API',
      url: `${baseUrl}&start=0`,
      status: 'live',
      httpStatus: lastHttpStatus || 200,
      count: dedup.length,
      latencyMs: totalLatency,
      fetchedAt: new Date().toISOString(),
      note: `${mapped.length} live openings fetched now • ${last24hCount} within 24h (${totalCount} active global roles)`,
    });

    return {
      jobs: dedup.length ? dedup : BASELINE_JOBS.map((j) => ({ ...j, within24h: true, minutesAgo: j.hoursAgo * 60 })),
      totalMicrosoftOpenings: totalCount || dedup.length,
    };
  } catch (err) {
    const prevJobs = prevCache?.jobs?.items || [];
    const fallbackJobs = prevJobs.length
      ? prevJobs
      : BASELINE_JOBS.map((j) => ({ ...j, within24h: true, minutesAgo: j.hoursAgo * 60 }));
    telemetry.push({
      id: 'ms-careers-24h',
      name: 'Microsoft Careers 24h Portal API',
      url: `${baseUrl}&start=0`,
      status: 'fallback',
      httpStatus: lastHttpStatus,
      count: fallbackJobs.length,
      latencyMs: totalLatency,
      fetchedAt: new Date().toISOString(),
      note: `Cached snapshot preserved (${err.message})`,
    });
    return {
      jobs: fallbackJobs,
      totalMicrosoftOpenings: prevCache?.jobs?.totalMicrosoftOpenings || fallbackJobs.length,
    };
  }
}

export async function runAutopilotSync(reason = 'scheduled-hourly') {
  const startedAt = new Date().toISOString();
  const prevCache = await readCache();
  const telemetry = [];

  const [healthItems, roadmaps, learnData, newsData, jobsData] = await Promise.all([
    crawlAzureHealth(telemetry),
    crawlRoadmaps(telemetry, prevCache),
    crawlLearnAndTenantArticles(telemetry, prevCache),
    crawlMicrosoftNewsAndDeprecations(telemetry),
    crawlJobs24h(telemetry, prevCache),
  ]);

  const snapshot = {
    meta: {
      domain: 'ms365.help',
      reason,
      lastSyncedAt: new Date().toISOString(),
      startedAt,
      nextScheduledAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      intervalMinutes: 60,
      liveFeedsCount: telemetry.filter((t) => t.status === 'live').length,
      totalFeedsCount: telemetry.length,
    },
    telemetry,
    health: healthItems,
    roadmaps,
    learn: {
      certifications: learnData.certifications,
      articles: learnData.articles,
    },
    tenantArticles: learnData.tenantArticles,
    deprecations: newsData.deprecations,
    guidelines: BASELINE_GUIDELINES,
    news: newsData.news,
    jobs: {
      items: jobsData.jobs,
      last24hCount: jobsData.jobs.filter((j) => j.within24h).length,
      totalMicrosoftOpenings: jobsData.totalMicrosoftOpenings,
    },
  };

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
  } catch {
    // Fallback to OS temp dir on read-only serverless deployments (e.g. Vercel)
    try {
      await fs.writeFile(TMP_CACHE_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    } catch {
      // ignore if tmp write also unavailable
    }
  }
  return snapshot;
}

export async function getSnapshotOrSeed() {
  const cached = await readCache();
  if (cached) return cached;
  return {
    meta: {
      domain: 'ms365.help',
      reason: 'initial-baseline',
      lastSyncedAt: new Date().toISOString(),
      nextScheduledAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      intervalMinutes: 60,
      liveFeedsCount: 0,
      totalFeedsCount: 13,
    },
    telemetry: [],
    health: BASELINE_HEALTH_ITEMS,
    roadmaps: BASELINE_ROADMAPS,
    learn: {
      certifications: [],
      articles: BASELINE_LEARN_ARTICLES,
    },
    tenantArticles: BASELINE_LEARN_ARTICLES.map((a) => ({
      ...a,
      kind: 'Module',
      category: 'Tenant Onboarding & DNS',
      productKey: 'm365',
    })),
    deprecations: BASELINE_DEPRECATIONS,
    guidelines: BASELINE_GUIDELINES,
    news: [],
    jobs: {
      items: BASELINE_JOBS.map((j) => ({ ...j, within24h: true, minutesAgo: j.hoursAgo * 60 })),
      last24hCount: BASELINE_JOBS.length,
      totalMicrosoftOpenings: BASELINE_JOBS.length,
    },
  };
}
