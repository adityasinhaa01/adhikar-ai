# AdhikarAI Problem Alignment & Civic Impact

## Chosen Vertical
**Civic Rights, Public Benefits & Statutory Notice Navigation** — helping residents turn opaque benefit terminations, disability denials, and emergency utility shutoffs into verified legal action packets.

## Problem-to-Implementation Mapping

| Civic Need | Architectural Solution | Evidence |
|---|---|---|
| **Opaque Legal Jargon** | Structured entity extraction (`GeminiNoticeExtractor` + `offline-fallback-extractor.ts`) + Epistemic Provenance Ledger | [compile-adhikar-plan.ts](src/application/use-cases/compile-adhikar-plan.ts), [EpistemicLedger.tsx](src/features/action-compiler/EpistemicLedger.tsx) |
| **Holiday-Shifted Deadlines** | Deterministic business-day + Nager.Date public holiday roll-forward + 30-day good-cause tolling | [deadline-calculator.ts](src/domain/policies/deadline-calculator.ts) |
| **Hallucination Prevention** | Neuro-symbolic separation + concurrent `Federal Register`, `Nager.Date`, and `US Census` verification | [composite-statutory-verifier.ts](src/infrastructure/verifiers/composite-statutory-verifier.ts), [docs/adr/001-neuro-symbolic-statutory-compilation.md](docs/adr/001-neuro-symbolic-statutory-compilation.md) |
| **Accessibility & Language Equity** | WCAG 2.2 AA (`0` axe violations), bilingual English / हिंदी UI, `hi-IN` speech readout, `.ics` export | [bilingual-presenter.ts](src/features/action-compiler/bilingual-presenter.ts), [docs/accessibility.md](docs/accessibility.md) |
| **Human-in-the-Loop Safety** | Explicit verification checkbox before appeal letter download/print | [AppealExportModal.tsx](src/features/action-compiler/AppealExportModal.tsx) |
