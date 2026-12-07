# ADR-001: Neuro-Symbolic Statutory Compilation

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
Pure LLM chat interfaces hallucinate statutory citations, miscalculate business-day deadlines across weekends and public holidays, and cannot guarantee deterministic reproducibility in high-stakes civic-rights workflows.

## Decision
Pair `@google/genai` (`gemini-3.5-flash-lite`) structured JSON extraction (with deterministic offline fallback) with pure TypeScript symbolic domain policies (`deadline-calculator.ts`, `evidence-gap-solver.ts`, `urgency-classifier.ts`, `appeal-packet-compiler.ts`) and live public API verification (`Federal Register`, `Nager.Date`, `US Census`).

## Consequences
- Every compiled deadline, urgency tier, and evidence gap is 100% deterministic and mutation-tested (`508/508` StrykerJS mutants killed).
- Outages or missing API keys degrade gracefully to `DETERMINISTIC_FALLBACK` without downtime.
