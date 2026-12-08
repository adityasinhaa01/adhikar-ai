# Code Quality Report

Generated: 2026-12-08T19:18:32.442Z

## Static Analysis & Quality Gates

| Gate | Tool | Result |
|---|---|---|
| Architecture Boundaries | `dependency-cruiser` | 0 violations (61 modules, 151 dependencies cruised) |
| Copy-Paste Duplication | `jscpd` | 0.00% duplication (0 clones found) |
| Unused Code / Deps | `knip` | 0 unused files, exports, or dependencies |
| Complexity & Size | `eslint` + `check-complexity.mjs` | 0 violations (<= 180 lines/file, <= 40 lines/fn, complexity <= 8, depth <= 3) |
| Secret Scan | `check-secrets.mjs` | 0 hardcoded secrets detected |

## Per-File Size & Function Count (`src/**/*.{ts,tsx}`)

Total source files analyzed: **64**

| File | Lines | Functions |
|---|---:|---:|
| `src/app/api/clarify/route.ts` | 37 | 1 |
| `src/app/api/compile/route.ts` | 51 | 3 |
| `src/app/api/health/route.ts` | 18 | 1 |
| `src/app/layout.tsx` | 18 | 1 |
| `src/app/page.tsx` | 7 | 1 |
| `src/application/ports/clarify-assistant-port.ts` | 15 | 0 |
| `src/application/ports/notice-extractor-port.ts` | 20 | 0 |
| `src/application/ports/statutory-verifier-port.ts` | 21 | 0 |
| `src/application/use-cases/compile-adhikar-plan.ts` | 71 | 2 |
| `src/domain/models/adhikar-types.ts` | 125 | 0 |
| `src/domain/policies/action-step-builder.ts` | 43 | 1 |
| `src/domain/policies/appeal-packet-compiler.ts` | 136 | 9 |
| `src/domain/policies/clarification-patcher.ts` | 78 | 6 |
| `src/domain/policies/deadline-calculator.ts` | 117 | 9 |
| `src/domain/policies/evidence-gap-solver.ts` | 75 | 5 |
| `src/domain/policies/notice-validity-auditor.ts` | 43 | 1 |
| `src/domain/policies/offline-fallback-extractor.ts` | 77 | 8 |
| `src/domain/policies/response-strategy-matrix.ts` | 59 | 2 |
| `src/domain/policies/urgency-classifier.ts` | 30 | 5 |
| `src/domain/sanitization/client-pii-vault.ts` | 50 | 4 |
| `src/domain/sanitization/ground-extraction.ts` | 25 | 1 |
| `src/domain/sanitization/input-sanitizer.ts` | 38 | 1 |
| `src/features/action-compiler/ActionPlanTabs.tsx` | 125 | 8 |
| `src/features/action-compiler/ActionPlanView.tsx` | 114 | 14 |
| `src/features/action-compiler/AppealExportModal.tsx` | 98 | 12 |
| `src/features/action-compiler/ClarificationChatPanel.tsx` | 74 | 9 |
| `src/features/action-compiler/ClarificationMessageList.tsx` | 81 | 8 |
| `src/features/action-compiler/DeadlineCard.tsx` | 71 | 5 |
| `src/features/action-compiler/DocumentGapCard.tsx` | 92 | 10 |
| `src/features/action-compiler/EpistemicLedger.tsx` | 96 | 11 |
| `src/features/action-compiler/bilingual-presenter.ts` | 81 | 3 |
| `src/features/action-compiler/ics-calendar-builder.ts` | 64 | 8 |
| `src/features/action-compiler/speech-readout.ts` | 33 | 3 |
| `src/features/notice-capture/AttachmentDropzone.tsx` | 79 | 5 |
| `src/features/notice-capture/NoticeInputForm.tsx` | 92 | 9 |
| `src/features/notice-capture/VoiceDictationControl.tsx` | 88 | 8 |
| `src/features/notice-capture/attachment-helpers.ts` | 53 | 6 |
| `src/features/notice-capture/demo-scenarios.ts` | 39 | 2 |
| `src/features/workspace/AdhikarWorkspace.tsx` | 111 | 15 |
| `src/features/workspace/HeroEditorialArt.tsx` | 16 | 1 |
| `src/features/workspace/LandingOverview.tsx` | 56 | 2 |
| `src/features/workspace/WorkspaceHeader.tsx` | 42 | 2 |
| `src/features/workspace/compile-api-client.ts` | 48 | 3 |
| `src/features/workspace/use-adhikar-controller.ts` | 72 | 18 |
| `src/infrastructure/composition/service-factory.ts` | 40 | 2 |
| `src/infrastructure/gemini/clarify-prompt-helpers.ts` | 110 | 8 |
| `src/infrastructure/gemini/extraction-prompt.ts` | 56 | 1 |
| `src/infrastructure/gemini/gemini-clarify-assistant.ts` | 55 | 1 |
| `src/infrastructure/gemini/gemini-notice-extractor.ts` | 84 | 2 |
| `src/infrastructure/security/sha256-cache.ts` | 57 | 3 |
| `src/infrastructure/security/sliding-window-limiter.ts` | 58 | 3 |
| `src/infrastructure/verifiers/census-geo-verifier.ts` | 39 | 1 |
| `src/infrastructure/verifiers/circuit-breaker.ts` | 44 | 3 |
| `src/infrastructure/verifiers/composite-statutory-verifier.ts` | 51 | 4 |
| `src/infrastructure/verifiers/federal-register-verifier.ts` | 43 | 2 |
| `src/infrastructure/verifiers/http-fetch-json.ts` | 22 | 1 |
| `src/infrastructure/verifiers/nager-holiday-verifier.ts` | 37 | 2 |
| `src/shared/configuration/env.ts` | 25 | 2 |
| `src/shared/errors/app-error.ts` | 27 | 1 |
| `src/shared/http/api-route-helpers.ts` | 130 | 14 |
| `src/shared/utilities/redacting-logger.ts` | 44 | 6 |
| `src/shared/validation/clarify-schemas.ts` | 93 | 0 |
| `src/shared/validation/compile-schemas.ts` | 53 | 0 |
| `src/shared/validation/magic-bytes.ts` | 50 | 11 |
