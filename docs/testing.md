# Testing Strategy

AdhikarAI uses a four-tier verification pyramid:

1. **Unit & Component Tests (`tests/unit/**`)**: Vitest + React Testing Library + `@testing-library/jest-dom` with V8 coverage thresholds at `>= 98.5%` across statements, branches, functions, and lines.
2. **Mutation Testing (`stryker.config.mjs`)**: StrykerJS (`@stryker-mutator/vitest-runner`) mutating `src/domain/**/*.ts` with a breaking threshold of `>= 99.5%`.
3. **Contract & Integration Tests (`tests/contract/**`, `tests/integration/**`)**: Validates `@google/genai` multimodal/JSON schema invocation, concurrent `Promise.allSettled` verifier resilience, and `/api/compile` + `/api/health` HTTP contracts.
4. **E2E & WCAG 2.2 AA Accessibility (`tests/e2e/**`, `tests/accessibility/**`)**: Playwright across desktop (`1280x800`) and mobile (`390x844`) viewports with `@axe-core/playwright` asserting zero violations.
