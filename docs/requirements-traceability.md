# Requirements Traceability Matrix

| Criterion | Primary Implementation | Verification Gate |
|---|---|---|
| 1. Code Quality | Hexagonal architecture in `src/`, ESLint complexity `<= 8`, depth `<= 3`, `<= 40` lines/fn, `<= 180` lines/file | `npm run lint`, `typecheck`, `check:architecture`, `check:unused`, `check:duplication`, `check:complexity` |
| 2. Security | `magic-bytes.ts`, `input-sanitizer.ts`, `sliding-window-limiter.ts`, `redacting-logger.ts`, `next.config.ts` | `npm run security:check`, `tests/unit/security-and-validation.test.ts`, `tests/integration/compile-api.test.ts` |
| 3. Efficiency | `Promise.allSettled` + `AbortSignal.timeout(4000)`, `sha256-cache.ts`, `gemini-3.5-flash-lite` | `tests/contract/statutory-verifiers.test.ts`, `tests/integration/compile-api.test.ts`, `npm run build` |
| 4. Testing | Vitest (`>= 98.5%` coverage), StrykerJS (`>= 99.5%` domain mutation), Playwright E2E | `npm run test:coverage`, `npm run test:mutation`, `npm run test:e2e` |
| 5. Accessibility | Skip link, landmarks, high-contrast toggle, `aria-live="assertive"`, `speechSynthesis`, Escape modal | `npm run test:a11y` (`@axe-core/playwright` desktop + mobile) |
| 6. Problem Alignment | Multimodal notice extraction + Federal Register, Nager.Date, US Census Geocoder + formal appeal compiler | `tests/unit/*.test.ts`, `tests/contract/*.test.ts`, `tests/e2e/adhikar-journey.spec.ts` |
