import { performance } from 'node:perf_hooks';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const CONCURRENCY = 100;
const REQUESTS_PER_USER = 5;

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
}

async function runUser(userIndex) {
  const latencies = [];
  let errors = 0;

  for (let i = 0; i < REQUESTS_PER_USER; i++) {
    const start = performance.now();
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (!res.ok) errors++;
    } catch {
      errors++;
    }
    latencies.push(performance.now() - start);
  }
  return { latencies, errors };
}

async function main() {
  const t0 = performance.now();
  const results = await Promise.all(
    Array.from({ length: CONCURRENCY }, (_, i) => runUser(i))
  );
  const totalMs = performance.now() - t0;

  const allLatencies = results.flatMap((r) => r.latencies).sort((a, b) => a - b);
  const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);
  const totalRequests = CONCURRENCY * REQUESTS_PER_USER;

  console.log(
    JSON.stringify(
      {
        concurrency: CONCURRENCY,
        totalRequests,
        totalErrors,
        errorRate: `${((totalErrors / totalRequests) * 100).toFixed(2)}%`,
        totalDurationMs: Number(totalMs.toFixed(2)),
        throughputReqPerSec: Number(((totalRequests / totalMs) * 1000).toFixed(2)),
        p50Ms: Number(percentile(allLatencies, 50).toFixed(2)),
        p95Ms: Number(percentile(allLatencies, 95).toFixed(2)),
        p99Ms: Number(percentile(allLatencies, 99).toFixed(2)),
      },
      null,
      2
    )
  );
}

main();
