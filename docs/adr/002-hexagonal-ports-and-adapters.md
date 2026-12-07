# ADR-002: Hexagonal Ports and Adapters

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
Tightly coupling legal calculation logic to Next.js Route Handlers, React components, or `@google/genai` SDKs makes formal verification, regional statutory adaptation (e.g., Indian NFSA/RTI/SERC adapters), and mutation testing fragile.

## Decision
Enforce a strict Hexagonal Architecture via `dependency-cruiser`:
- `src/domain/**` has zero external or framework dependencies.
- `src/application/**` defines `NoticeExtractorPort`, `StatutoryVerifierPort`, and `ClarifyAssistantPort`.
- `src/infrastructure/**` implements adapters for Gemini, public statutory APIs (guarded by `VerifierCircuitBreaker`), SHA-256 caching, and rate limiting.

## Consequences
- New regional statutory adapters can be swapped behind `StatutoryVerifierPort` with zero changes to domain policies.
- `dependency-cruiser` guarantees 0 boundary violations in CI.
