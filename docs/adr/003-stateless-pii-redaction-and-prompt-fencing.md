# ADR-003: Stateless PII Redaction and Prompt Fencing

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
Civic-rights notices frequently contain sensitive citizen PII (SSNs, phone numbers, emails) and untrusted text or binary attachments that may contain prompt-injection attempts or spoofed MIME types.

## Decision
Process all requests ephemerally without a persistent PII database, normalize citizen text with Unicode `NFC`, strip control characters, escape angle brackets, fence prompts inside `<untrusted_citizen_input>` / `<untrusted_citizen_question>` delimiters, validate attachment magic bytes (`415`), and route all logs through `redactingLogger`.

## Consequences
- Zero citizen PII is persisted at rest or leaked into structured logs.
- Every API response carries an `X-Request-Id` correlation UUID for safe observability.
