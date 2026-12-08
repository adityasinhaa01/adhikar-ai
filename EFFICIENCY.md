# AdhikarAI Efficiency & Performance Evidence

## Key Efficiency Mechanisms
1. **Concurrent Statutory Verification:** `CompositeStatutoryVerifier` runs Federal Register, Nager.Date, and US Census lookups concurrently via `Promise.allSettled`, bounded by `AbortSignal.timeout(4000)` and per-provider `VerifierCircuitBreaker` (`src/infrastructure/verifiers/circuit-breaker.ts`).
2. **Content-Addressed SHA-256 Deduplication Cache:** `Sha256TtlCache` (`src/infrastructure/security/sha256-cache.ts`) hashes normalized citizen text, location context, and attachment digests (`CACHE_TTL_MS=300000`, `CACHE_MAX_ENTRIES=256`) to eliminate redundant Gemini and HTTP calls.
3. **Zero-Downtime Deterministic Fallback:** When `GEMINI_API_KEY` is omitted or upstream calls fail, `extractNoticeDeterministically` and `buildOfflineClarification` execute locally in sub-millisecond time.

## Observed 20-Run Benchmark (`npm run benchmark`)
- **Cold Deterministic Execution:** `0.1072 ms` mean (`0.0798 ms` p50, `0.1805 ms` p95)
- **SHA-256 Cache Hit:** `0.0139 ms` mean (`0.0075 ms` p50, `0.0284 ms` p95)
- **Cache Speedup:** `7.71x` (see [docs/performance.md](docs/performance.md))

## Footprint & Build Efficiency
- **Tracked Repository Size:** ~`1.1 MB` (`< 10 MB` budget)
- **Container Image:** Multi-stage `node:22-alpine` with Next.js `output: "standalone"` ([Dockerfile](Dockerfile))
