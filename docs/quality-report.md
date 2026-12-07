# AdhikarAI Code Quality & Verification Report

## 1. Hexagonal Architecture Verification
`dependency-cruiser` enforces strict unidirectional dependencies across `src/`:
- **Domain (`src/domain/**`)**: Pure TypeScript policies, types, and input sanitization with zero external or framework imports.
- **Application (`src/application/**`)**: Ports and `compileAdhikarPlanUseCase` depending only on `domain` and `shared`.
- **Infrastructure (`src/infrastructure/**`)**: Adapters for `@google/genai`, statutory public APIs, SHA-256 cache, and rate limiting.
- **Features & App Router (`src/features/**`, `src/app/**`)**: WCAG 2.2 AA UI components and guarded Next.js Route Handlers.

## 2. File-Size & Complexity Budgets
- **Max Lines per File:** `<= 150` lines across decomposed UI modules and domain/application files (`check-complexity.mjs`).
- **Max Lines per Function:** `<= 40` lines (`eslint` `max-lines-per-function`).
- **Cyclomatic Complexity:** `<= 6` target (`eslint` `complexity` gate).
- **Max Nesting Depth:** `<= 3` (`eslint` `max-depth`).

## 3. Zero-Duplication & Dead-Code Gates
- **`jscpd`:** `0.00%` copy-paste duplication (`0` clones across TypeScript, TSX, JavaScript, and CSS).
- **`knip`:** `0` unused files, `0` unused exports, and `0` unused dependencies.

## 4. TSDoc, Immutability & Mutation-Testing Rigor
- All exported types, interfaces, classes, and functions in `src/domain/**`, `src/application/**`, `src/shared/configuration/env.ts`, and `src/shared/errors/app-error.ts` carry formal TSDoc (`/** ... */`) contracts and `readonly` property immutability.
- **StrykerJS Mutation Score:** **100.00%** (`501` killed, `7` timeout, `0` survived / `508` total mutants evaluated across `src/domain/**/*.ts`).
- **Security Hardening:** Strict CSP, HSTS (`max-age=63072000; includeSubDomains; preload`), `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` on `/api/health`, magic-byte validation (`415`), origin allowlist (`403`), and sliding-window rate limiting (`429`).
