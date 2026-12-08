# AdhikarAI Verification Scorecard

Generated: 2026-12-08T15:52:57.765Z

| Evaluation Pillar | Primary Gates | Observed Metric | Evidence |
|---|---|---|---|
| **1. Code Quality** | `dependency-cruiser`, `knip`, `jscpd`, `check-complexity.mjs`, `eslint`, `tsc` | **0** arch violations, **0%** duplication, **0** unused, **0** complexity violations (62 files) | [CODE_QUALITY.md](CODE_QUALITY.md), [docs/quality-report.md](docs/quality-report.md) |
| **2. Security** | `check-secrets.mjs`, magic-byte `415`, `403`/`413`/`429`, CSP/HSTS/COOP, `X-Request-Id` | **0** secrets; full header & boundary test suite passing | [SECURITY.md](SECURITY.md), [docs/threat-model.md](docs/threat-model.md) |
| **3. Efficiency** | `Promise.allSettled` + `AbortSignal.timeout(4000)`, `VerifierCircuitBreaker`, SHA-256 cache | **100%** covered cache/verifiers; sub-ms deterministic & cache paths | [EFFICIENCY.md](EFFICIENCY.md), [docs/performance.md](docs/performance.md) |
| **4. Testing & Mutation** | Vitest V8 + StrykerJS (`src/domain/**/*.ts`) + Playwright E2E | **100%** Stmt · **98.86%** Branch · **99.08%** Fn · **100%** Line · **100%** Mutation (646/646) | [TESTING.md](TESTING.md), [testing-report.json](testing-report.json) |
| **5. Accessibility** | `@axe-core/playwright` WCAG 2.2 AA (`desktop-chromium` & `mobile-chromium`) | **0** accessibility violations (**2 / 2** suites passing) | [docs/accessibility.md](docs/accessibility.md) |
| **6. Problem Alignment** | Neuro-symbolic intake -> statutory APIs -> deadlines, gaps, bilingual audio, appeal packet | End-to-end verified (**2 / 2** Playwright E2E journeys) | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md), [README.md](README.md) |
