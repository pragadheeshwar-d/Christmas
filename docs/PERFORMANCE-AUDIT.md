# Performance Audit – Christmas Tech Quest

## Measured Load Test (100 Concurrent Users)
Executed `node tests/load/node-100-users.mjs` against `http://localhost:4000/api/health` (100 concurrent virtual users, 500 total requests):
- **Total Requests**: 500
- **Errors**: 0 (0.00%)
- **Throughput**: 1,610.29 req/s
- **p50 Latency**: 30.95 ms
- **p95 Latency**: 106.34 ms
- **p99 Latency**: 108.59 ms

## Gaps
- **PERF-001 (High)**: `k6` is not installed in the local environment, and the full authenticated exam flow (login -> start -> autosave -> heartbeat -> submit) has not yet been load-tested against managed PostgreSQL. Status: **PARTIAL**.
