import { getSnapshotOrSeed, runAutopilotSync } from '../server/crawler.js';
import {
  answerMicrosoftChatQuery,
  generateBandwidthPayloadBuffer,
  inspectClientAndPublicIp,
  inspectDomainDns,
  lookupTenantByDomain,
  runMicrosoftNetworkTest,
} from '../server/toolsApi.js';

const LOCALE_MAP = {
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

export default async function handler(req, res) {
  const url = req.url || '';
  try {
    const parsed = new URL(url, 'https://ms365.help');
    const pathname = parsed.pathname;

    if (pathname.includes('/sitemap.xml')) {
      const snap = await getSnapshotOrSeed();
      const lastMod = (snap.meta?.lastSyncedAt || new Date().toISOString()).slice(0, 10);
      const routes = ['/', '/tenant-setup', '/news', '/health', '/3d-academy', '/roadmaps', '/tools', '/store', '/jobs'];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
        .map((r) => `  <url><loc>https://ms365.help${r}</loc><lastmod>${lastMod}</lastmod></url>`)
        .join('\n')}\n</urlset>`;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      return res.status(200).send(xml);
    }

    if (pathname.includes('/api/status')) {
      const snap = await getSnapshotOrSeed();
      return res.status(200).json({
        ok: true,
        domain: 'ms365.help',
        lastSyncedAt: snap.meta?.lastSyncedAt,
        liveFeedsCount: snap.meta?.liveFeedsCount || 0,
        totalFeedsCount: snap.meta?.totalFeedsCount || 14,
      });
    }

    if (pathname.includes('/api/learn/localized')) {
      const lang = String(parsed.searchParams.get('lang') || 'en').toLowerCase();
      const locale = LOCALE_MAP[lang] || 'en-us';
      try {
        const r = await fetch(`https://learn.microsoft.com/api/catalog/?locale=${locale}&type=certifications`, {
          headers: { 'User-Agent': 'ms365-help-Autopilot/2.0' },
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = await r.json();
        const certs = (data.certifications || [])
          .filter((c) => /solutions-architect|administrator|cybersecurity|ai-engineer|devops/i.test(c.uid || ''))
          .slice(0, 12);
        return res.status(200).json({ locale, certifications: certs });
      } catch (err) {
        return res.status(200).json({ locale, certifications: [], error: err.message });
      }
    }

    if (pathname.includes('/api/health')) {
      const snap = await getSnapshotOrSeed();
      return res.status(200).json({ meta: snap.meta, items: snap.health });
    }

    if (pathname.includes('/api/jobs')) {
      const snap = await getSnapshotOrSeed();
      return res.status(200).json({ meta: snap.meta, ...snap.jobs });
    }

    if (pathname.includes('/tools/tenant')) {
      const domain = parsed.searchParams.get('domain') || 'microsoft.com';
      const result = await lookupTenantByDomain(domain);
      return res.status(result.ok ? 200 : 400).json(result);
    }

    if (pathname.includes('/tools/myip')) {
      return res.status(200).json(await inspectClientAndPublicIp(req));
    }

    if (pathname.includes('/tools/dns')) {
      const domain = parsed.searchParams.get('domain') || 'microsoft.com';
      const result = await inspectDomainDns(domain);
      return res.status(result.ok ? 200 : 400).json(result);
    }

    if (pathname.includes('/tools/networktest')) {
      return res.status(200).json(await runMicrosoftNetworkTest());
    }

    if (pathname.includes('/tools/bandwidth-sample')) {
      if (req.method === 'POST') {
        return res.status(200).json({ ok: true, ts: Date.now() });
      }
      const kb = parsed.searchParams.get('kb') || '512';
      const buf = generateBandwidthPayloadBuffer(kb);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Length', String(buf.byteLength));
      res.setHeader('Cache-Control', 'no-store, no-transform');
      return res.status(200).send(buf);
    }

    if (req.method === 'POST' && url.includes('/autopilot/sync')) {
      const snap = await runAutopilotSync('vercel-manual-sync');
      return res.status(200).json(snap);
    }

    if (req.method === 'POST' && url.includes('/api/chat')) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      let body = {};
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      } catch {
        body = {};
      }
      const snap = await getSnapshotOrSeed();
      return res.status(200).json(answerMicrosoftChatQuery(body.query || '', snap));
    }

    if (url.includes('/cron')) {
      const snap = await runAutopilotSync('vercel-hourly-cron');
      return res.status(200).json({ ok: true, syncedAt: snap.meta.lastSyncedAt });
    }

    const snap = await getSnapshotOrSeed();
    return res.status(200).json(snap);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
