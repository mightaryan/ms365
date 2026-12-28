import compression from 'compression';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSnapshotOrSeed, runAutopilotSync } from './crawler.js';
import {
  answerMicrosoftChatQuery,
  generateBandwidthPayloadBuffer,
  inspectClientAndPublicIp,
  inspectDomainDns,
  lookupTenantByDomain,
  runMicrosoftNetworkTest,
} from './toolsApi.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(
  compression({
    filter: (req, res) => {
      if (req.path.includes('/bandwidth-sample')) return false;
      return compression.filter(req, res);
    },
  })
);
app.use(express.json());

const ROUTE_SEO = {
  '/': {
    title: 'ms365.help — Microsoft 365, AI & Azure IT Command Center, 3D Academy & Tenant Setup',
    desc: 'All-in-one Microsoft 365, Azure & Copilot AI portal: 500+ tenant setup guides, live service health, 18 interactive 3D certification labs, IT tools, Surface store & 24h jobs.',
  },
  '/tenant-setup': {
    title: 'Microsoft 365 Tenant Setup Studio, DNS Generator & 500+ Guides | ms365.help',
    desc: 'Step-by-step M365 tenant deployment checklist, live SPF/DKIM/DMARC DNS generator, one-click PowerShell hardening builder, and 500+ Microsoft admin articles.',
  },
  '/news': {
    title: 'Microsoft Official News, Copilot AI & Product Launches | ms365.help',
    desc: 'Hourly dispatches across Microsoft Official Blog, Copilot AI, Windows & Surface, Microsoft Security, Graph Changelog, and PowerShell Engineering.',
  },
  '/health': {
    title: 'Microsoft Service Health, Incident ETAs & Error Code Decoder | ms365.help',
    desc: 'Monitor ongoing M365 & Azure incidents, advisories, degradations, guided ticket triage playbooks, and AADSTS/Intune/Exchange error fixes.',
  },
  '/3d-academy': {
    title: 'Interactive 3D Microsoft Certification Academy (AZ-900 to AZ-305 & MS-102) | ms365.help',
    desc: 'Master Azure and Microsoft 365 certifications in interactive WebGL 3D topologies with step-by-step mini-lessons, SLA simulator, and exam practice.',
  },
  '/roadmaps': {
    title: 'Microsoft 365 & Azure Roadmaps, Guidelines & Deprecated CLI | ms365.help',
    desc: 'Track 450+ live M365 and Azure roadmap updates alongside retired MSOnline/AzureAD/EXO PowerShell commands and modern Graph replacements.',
  },
  '/tools': {
    title: 'Microsoft IT Tools Hub: WhatIsMyTenantID, MyIP, NetworkTest & JWT | ms365.help',
    desc: 'Live Microsoft Entra Tenant ID lookup, public IP & Named Location CIDR helper, M365 endpoint latency tester, MX/SPF/DKIM inspector, JWT decoder & RBAC advisor.',
  },
  '/store': {
    title: 'Microsoft 365, Copilot & Azure Licensing Hub & Seat Estimator | ms365.help',
    desc: 'Compare Microsoft 365 Business Premium, E3, E5, Copilot, Intune Suite, Windows 11 CSP & Azure FinOps feature matrix, and calculate tenant license budgets.',
  },
  '/jobs': {
    title: 'Microsoft 24-Hour Live Job Portal & Cloud Careers | ms365.help',
    desc: 'Browse engineering, solutions architect, SRE, and support openings crawled directly from Microsoft Careers within the last 24 hours.',
  },
};

function escapeAttr(val = '') {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderSeoHtml(reqPath) {
  const htmlPath = path.join(DIST_DIR, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  const cleanPath = reqPath === '/' ? '/' : reqPath.replace(/\/+$/, '');
  const meta = ROUTE_SEO[cleanPath] || ROUTE_SEO['/'];
  const canonicalUrl = `https://ms365.help${cleanPath === '/' ? '/' : cleanPath}`;

  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeAttr(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeAttr(meta.desc)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeAttr(meta.desc)}" />`
  );
  return html;
}

let syncInProgress = null;

async function ensureFreshSnapshot(force = false) {
  if (syncInProgress) return syncInProgress;
  const current = await getSnapshotOrSeed();
  const ageMs = Date.now() - new Date(current.meta.lastSyncedAt || 0).getTime();
  const needsInitialCrawl = current.meta.reason === 'initial-baseline';
  if (force || needsInitialCrawl || ageMs > 55 * 60 * 1000) {
    syncInProgress = runAutopilotSync(force ? 'manual-refresh' : 'hourly-autopilot')
      .catch((err) => {
        console.error('[ms365.help] Sync error:', err);
        return current;
      })
      .finally(() => {
        syncInProgress = null;
      });
    return syncInProgress;
  }
  return current;
}

// Dynamic SEO XML Sitemap
app.get('/sitemap.xml', async (_req, res) => {
  try {
    const snap = await getSnapshotOrSeed();
    const lastMod = (snap.meta?.lastSyncedAt || new Date().toISOString()).slice(0, 10);
    const urls = Object.keys(ROUTE_SEO).map((route) => ({
      loc: `https://ms365.help${route === '/' ? '/' : route}`,
      priority: route === '/' ? '1.0' : '0.9',
      freq: route === '/news' || route === '/health' || route === '/jobs' ? 'hourly' : 'daily',
    }));

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/status', async (_req, res) => {
  const snap = await getSnapshotOrSeed();
  res.json({
    ok: true,
    domain: 'ms365.help',
    lastSyncedAt: snap.meta?.lastSyncedAt,
    liveFeedsCount: snap.meta?.liveFeedsCount || 0,
    totalFeedsCount: snap.meta?.totalFeedsCount || 14,
  });
});

app.get('/api/dashboard', async (_req, res) => {
  try {
    const snap = await getSnapshotOrSeed();
    res.json(snap);
    const ageMs = Date.now() - new Date(snap.meta.lastSyncedAt || 0).getTime();
    if (snap.meta.reason === 'initial-baseline' || ageMs > 55 * 60 * 1000) {
      ensureFreshSnapshot(false);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/autopilot/sync', async (_req, res) => {
  try {
    const snap = await ensureFreshSnapshot(true);
    res.json(snap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/learn/localized', async (req, res) => {
  const localeMap = {
    en: 'en-us',
    es: 'es-es',
    fr: 'fr-fr',
    de: 'de-de',
    ja: 'ja-jp',
    zh: 'zh-cn',
    hi: 'en-us',
    ar: 'ar-sa',
    pt: 'pt-br',
    ko: 'ko-kr',
  };
  const lang = String(req.query.lang || 'en').toLowerCase();
  const locale = localeMap[lang] || 'en-us';
  try {
    const url = `https://learn.microsoft.com/api/catalog/?locale=${locale}&type=certifications`;
    const r = await fetch(url, { headers: { 'User-Agent': 'ms365-help-Autopilot/2.0' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    const certs = (data.certifications || [])
      .filter((c) => /solutions-architect|administrator|cybersecurity|ai-engineer|devops/i.test(c.uid || ''))
      .slice(0, 12);
    res.json({ locale, certifications: certs });
  } catch (err) {
    res.json({ locale, certifications: [], error: err.message });
  }
});

app.get('/api/health', async (_req, res) => {
  const snap = await getSnapshotOrSeed();
  res.json({ meta: snap.meta, items: snap.health });
});

app.get('/api/jobs', async (_req, res) => {
  const snap = await getSnapshotOrSeed();
  res.json({ meta: snap.meta, ...snap.jobs });
});

app.get('/api/tools/tenant', async (req, res) => {
  try {
    const result = await lookupTenantByDomain(String(req.query.domain || 'microsoft.com'));
    res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/tools/myip', async (req, res) => {
  try {
    const result = await inspectClientAndPublicIp(req);
    res.json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/tools/dns', async (req, res) => {
  try {
    const result = await inspectDomainDns(String(req.query.domain || 'microsoft.com'));
    res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/tools/networktest', async (_req, res) => {
  try {
    const result = await runMicrosoftNetworkTest();
    res.json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/tools/bandwidth-sample', (req, res) => {
  const buf = generateBandwidthPayloadBuffer(req.query.kb || 512);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', String(buf.byteLength));
  res.setHeader('Cache-Control', 'no-store, no-transform');
  res.send(buf);
});

app.post('/api/tools/bandwidth-sample', express.raw({ type: '*/*', limit: '4mb' }), (req, res) => {
  const receivedBytes = Buffer.isBuffer(req.body) ? req.body.byteLength : 0;
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, receivedBytes, ts: Date.now() });
});

app.post('/api/chat', async (req, res) => {
  try {
    const snap = await getSnapshotOrSeed();
    const reply = answerMicrosoftChatQuery(req.body?.query || '', snap);
    res.json(reply);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

if (fs.existsSync(DIST_DIR)) {
  // Handle root and SEO routes first with per-route SSR metadata injection
  app.get('/', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderSeoHtml(req.path));
  });

  app.use(
    express.static(DIST_DIR, {
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      },
    })
  );

  app.get('/{*splat}', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderSeoHtml(req.path));
  });
}

app.listen(PORT, () => {
  console.log(`[ms365.help] Server running at http://localhost:${PORT}`);
  setTimeout(() => {
    ensureFreshSnapshot(false);
  }, 500);
  setInterval(() => {
    ensureFreshSnapshot(true);
  }, 60 * 60 * 1000);
});
