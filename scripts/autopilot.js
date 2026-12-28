import { runAutopilotSync } from '../server/crawler.js';

async function main() {
  console.log('[MS365.help Autopilot] Starting hourly crawl across Microsoft live feeds...');
  const snapshot = await runAutopilotSync('cli-autopilot');
  console.log(
    `[MS365.help Autopilot] Done! Live feeds: ${snapshot.meta.liveFeedsCount}/${snapshot.meta.totalFeedsCount} | ` +
      `Health: ${snapshot.health.length} | Roadmaps: ${snapshot.roadmaps.length} | ` +
      `Tenant & Admin Articles: ${snapshot.tenantArticles?.length || 0} | News: ${snapshot.news.length} | Jobs (24h): ${snapshot.jobs.last24hCount}`
  );
  for (const t of snapshot.telemetry) {
    console.log(`  - [${t.status.toUpperCase()}] ${t.name}: ${t.note} (${t.latencyMs}ms)`);
  }
}

main().catch((err) => {
  console.error('[MS365.help Autopilot] Fatal error:', err);
  process.exit(1);
});
