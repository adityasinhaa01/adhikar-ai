# AdhikarAI Performance & Efficiency Architecture

## 1. Concurrent Public Statutory Verification
`CompositeStatutoryVerifier` (`src/infrastructure/verifiers/composite-statutory-verifier.ts`) executes all three public statutory verifiers in parallel using `Promise.allSettled`:
- **Federal Register API** (`federal-register-verifier.ts`): verifies federal regulatory citations.
- **Nager.Date Public Holiday API** (`nager-holiday-verifier.ts`): resolves federal/public holidays for business-day roll-forward deadline math.
- **US Census Geocoder API** (`census-geo-verifier.ts`): normalizes citizen jurisdiction context.

Each outbound HTTP request enforces a strict `AbortSignal.timeout(4000)` (`http-fetch-json.ts`). Because `Promise.allSettled` is non-blocking across independent providers, a slow or offline third-party API degrades gracefully without stalling the compile pipeline.

## 2. SHA-256 TTL Deduplication Cache
`Sha256TtlCache` (`src/infrastructure/security/sha256-cache.ts`) computes a deterministic SHA-256 digest over:
1. Unicode `NFC`-normalized, trimmed citizen notice text
2. Trimmed location context
3. Attachment MIME types and base64 digests

Default runtime bounds (`src/shared/configuration/env.ts`):
- `CACHE_TTL_MS = 300000` (5 minutes)
- `CACHE_MAX_ENTRIES = 256` (FIFO eviction when full)

Identical resubmissions bypass both Gemini API inference and outbound statutory HTTP calls, returning in sub-millisecond time.

## 3. Deterministic Offline Fallback Latency
When `GEMINI_API_KEY` is absent or an upstream LLM call fails, `GeminiNoticeExtractor` (`src/infrastructure/gemini/gemini-notice-extractor.ts`) falls back to `extractNoticeDeterministically` (`src/domain/policies/offline-fallback-extractor.ts`), keeping notice parsing and deadline compilation deterministic and sub-millisecond.

## 4. Observed 20-Run Pipeline Benchmark (`npm run benchmark`)
Measured via `scripts/benchmark-pipeline.mjs` (20 cold deterministic `compileAdhikarPlanUseCase` executions vs. 20 SHA-256 cache hits after a 1-run JIT warmup):

| Execution Mode | Runs | Mean (ms) | p50 (ms) | p95 (ms) |
|---|---:|---:|---:|---:|
| Cold Execution (Deterministic) | 20 | 0.1125 | 0.0718 | 0.1845 |
| SHA-256 Cache Hit | 20 | 0.0171 | 0.0115 | 0.0616 |

- **Observed Cache Speedup Factor:** **6.58x**

## 5. Repository & Container Footprint Budgets
- **Tracked Git Repository Size Budget:** Strictly `< 1.5 MB` (verified via `git ls-files | xargs -d '\n' du -ch | tail -n 1`, excluding `node_modules/`, `.next/`, `coverage/`, `reports/`, and `.stryker-tmp/`).
- **Production Container (`Dockerfile`):** Multi-stage `node:22-alpine` build with `output: "standalone"` (`next.config.ts`) running as non-root `nextjs` on port `3000` with a `/api/health` `HEALTHCHECK`.
