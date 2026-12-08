# Testing & Mutation Report

Generated: 2026-12-08T19:18:32.442Z

## 1. Vitest V8 Coverage Summary

| Metric | Percentage | Threshold |
|---|---:|---:|
| Statements | 100% | >= 98.5% |
| Branches | 98.91% | >= 98.5% |
| Functions | 98.7% | >= 98.5% |
| Lines | 100% | >= 98.5% |

### Per-File Coverage Breakdown

| File | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| `src/app/api/clarify/route.ts` | 100% | 100% | 100% | 100% |
| `src/app/api/compile/route.ts` | 100% | 100% | 100% | 100% |
| `src/app/api/health/route.ts` | 100% | 100% | 100% | 100% |
| `src/app/page.tsx` | 100% | 100% | 100% | 100% |
| `src/application/use-cases/compile-adhikar-plan.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/action-step-builder.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/appeal-packet-compiler.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/clarification-patcher.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/deadline-calculator.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/evidence-gap-solver.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/notice-validity-auditor.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/offline-fallback-extractor.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/response-strategy-matrix.ts` | 100% | 100% | 100% | 100% |
| `src/domain/policies/urgency-classifier.ts` | 100% | 100% | 100% | 100% |
| `src/domain/sanitization/client-pii-vault.ts` | 100% | 100% | 100% | 100% |
| `src/domain/sanitization/ground-extraction.ts` | 100% | 100% | 100% | 100% |
| `src/domain/sanitization/input-sanitizer.ts` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/ActionPlanTabs.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/ActionPlanView.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/AppealExportModal.tsx` | 100% | 95.45% | 100% | 100% |
| `src/features/action-compiler/bilingual-presenter.ts` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/ClarificationChatPanel.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/ClarificationMessageList.tsx` | 100% | 95.65% | 100% | 100% |
| `src/features/action-compiler/DeadlineCard.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/DocumentGapCard.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/EpistemicLedger.tsx` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/ics-calendar-builder.ts` | 100% | 100% | 100% | 100% |
| `src/features/action-compiler/speech-readout.ts` | 100% | 100% | 100% | 100% |
| `src/features/notice-capture/attachment-helpers.ts` | 100% | 100% | 100% | 100% |
| `src/features/notice-capture/AttachmentDropzone.tsx` | 100% | 100% | 100% | 100% |
| `src/features/notice-capture/demo-scenarios.ts` | 100% | 100% | 100% | 100% |
| `src/features/notice-capture/NoticeInputForm.tsx` | 100% | 100% | 100% | 100% |
| `src/features/notice-capture/VoiceDictationControl.tsx` | 100% | 100% | 100% | 100% |
| `src/features/workspace/AdhikarWorkspace.tsx` | 100% | 92.59% | 100% | 100% |
| `src/features/workspace/compile-api-client.ts` | 100% | 90.9% | 100% | 100% |
| `src/features/workspace/HeroEditorialArt.tsx` | 100% | 100% | 100% | 100% |
| `src/features/workspace/LandingOverview.tsx` | 100% | 100% | 100% | 100% |
| `src/features/workspace/use-adhikar-controller.ts` | 100% | 100% | 81.81% | 100% |
| `src/features/workspace/WorkspaceHeader.tsx` | 100% | 100% | 100% | 100% |
| `src/infrastructure/composition/service-factory.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/gemini/clarify-prompt-helpers.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/gemini/extraction-prompt.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/gemini/gemini-clarify-assistant.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/gemini/gemini-notice-extractor.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/security/sha256-cache.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/security/sliding-window-limiter.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/verifiers/census-geo-verifier.ts` | 100% | 88.88% | 100% | 100% |
| `src/infrastructure/verifiers/circuit-breaker.ts` | 100% | 100% | 75% | 100% |
| `src/infrastructure/verifiers/composite-statutory-verifier.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/verifiers/federal-register-verifier.ts` | 100% | 87.5% | 100% | 100% |
| `src/infrastructure/verifiers/http-fetch-json.ts` | 100% | 100% | 100% | 100% |
| `src/infrastructure/verifiers/nager-holiday-verifier.ts` | 100% | 100% | 100% | 100% |
| `src/shared/configuration/env.ts` | 100% | 100% | 100% | 100% |
| `src/shared/errors/app-error.ts` | 100% | 100% | 100% | 100% |
| `src/shared/http/api-route-helpers.ts` | 100% | 98.07% | 100% | 100% |
| `src/shared/utilities/redacting-logger.ts` | 100% | 91.66% | 100% | 100% |
| `src/shared/validation/clarify-schemas.ts` | 100% | 100% | 100% | 100% |
| `src/shared/validation/compile-schemas.ts` | 100% | 100% | 100% | 100% |
| `src/shared/validation/magic-bytes.ts` | 100% | 100% | 100% | 100% |

## 2. StrykerJS Domain Mutation Testing (`src/domain/**/*.ts`)

- **Mutation Score:** 100% (Threshold: >= 99.5%)
- **Summary:** 747 killed, 6 timeout, 0 survived / 753 total evaluated

| File | Killed | Timeout | Survived | NoCoverage | Score |
|---|---:|---:|---:|---:|---:|
| `src/domain/policies/action-step-builder.ts` | 21 | 0 | 0 | 0 | 100% |
| `src/domain/policies/appeal-packet-compiler.ts` | 94 | 0 | 0 | 0 | 100% |
| `src/domain/policies/clarification-patcher.ts` | 61 | 0 | 0 | 0 | 100% |
| `src/domain/policies/deadline-calculator.ts` | 104 | 6 | 0 | 0 | 100% |
| `src/domain/policies/evidence-gap-solver.ts` | 52 | 0 | 0 | 0 | 100% |
| `src/domain/policies/notice-validity-auditor.ts` | 47 | 0 | 0 | 0 | 100% |
| `src/domain/policies/offline-fallback-extractor.ts` | 150 | 0 | 0 | 0 | 100% |
| `src/domain/policies/response-strategy-matrix.ts` | 35 | 0 | 0 | 0 | 100% |
| `src/domain/policies/urgency-classifier.ts` | 58 | 0 | 0 | 0 | 100% |
| `src/domain/sanitization/client-pii-vault.ts` | 54 | 0 | 0 | 0 | 100% |
| `src/domain/sanitization/ground-extraction.ts` | 17 | 0 | 0 | 0 | 100% |
| `src/domain/sanitization/input-sanitizer.ts` | 54 | 0 | 0 | 0 | 100% |

## 3. End-to-End & WCAG 2.2 AA Accessibility Audits

| Suite | Tool | Result |
|---|---|---|
| End-to-End Citizen Journey | Playwright (`desktop-chromium` & `mobile-chromium`) | 2 / 2 passed |
| WCAG 2.2 AA Accessibility Audit | `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) | 2 / 2 passed (0 violations) |
