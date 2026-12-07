# Contributing to AdhikarAI

## Hexagonal Architecture Rules
1. `src/domain/**` must remain pure TypeScript with zero imports from `next`, `react`, `@google/genai`, `src/application`, `src/infrastructure`, or `src/features`.
2. `src/application/**` depends only on `src/domain/**` and `src/shared/**`.
3. Every file in `src/` must stay `<= 180` lines (target `<= 150`), every function `<= 40` lines, cyclomatic complexity `<= 8`, nesting depth `<= 3`, and `0%` copy-paste duplication.

## Verification Checklist
Run these commands before opening a pull request:
```bash
npm run verify
npm run test:mutation
NO_PROXY=127.0.0.1,localhost npm run test:e2e
NO_PROXY=127.0.0.1,localhost npm run test:a11y
```
