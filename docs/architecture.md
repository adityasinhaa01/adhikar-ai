# AdhikarAI Architecture

AdhikarAI is structured as a **Hexagonal / Clean Modular Monolith** with strict compile-time dependency boundaries enforced by `dependency-cruiser`.

## Layer Boundaries

1. **Domain (`src/domain/**`)**: Zero-dependency pure TypeScript implementing input sanitization, statutory business-day/holiday deadline calculation, evidence-gap set-difference solving, conservative urgency classification, appeal packet compilation, and deterministic offline fallback extraction.
2. **Application (`src/application/**`)**: Defines `NoticeExtractorPort` and `StatutoryVerifierPort`, orchestrated by `compileAdhikarPlanUseCase`.
3. **Infrastructure (`src/infrastructure/**`)**: Implements `@google/genai` (`gemini-3.5-flash-lite`) structured JSON extraction, concurrent `Promise.allSettled` public API verifiers (Federal Register, Nager.Date Public Holidays, US Census Geocoder) with `AbortSignal.timeout(4000)`, sliding-window rate limiting, and SHA-256 TTL caching.
4. **Shared (`src/shared/**`)**: Zod request/entity schemas, magic-byte binary signature validation, PII-redacting structured JSON logger, `AppError` hierarchy, and typed environment configuration.
5. **Features & App (`src/features/**`, `src/app/**`)**: WCAG 2.2 AA accessible Next.js App Router UI and hardened API route handlers (`/api/compile`, `/api/clarify`, `/api/health`).

## Architecture Decision Records (ADRs)

- [ADR-001: Neuro-Symbolic Statutory Compilation](adr/001-neuro-symbolic-statutory-compilation.md)
- [ADR-002: Hexagonal Ports and Adapters](adr/002-hexagonal-ports-and-adapters.md)
- [ADR-003: Stateless PII Redaction and Prompt Fencing](adr/003-stateless-pii-redaction-and-prompt-fencing.md)
