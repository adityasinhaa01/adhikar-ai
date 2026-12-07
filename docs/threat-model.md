# AdhikarAI STRIDE Threat Model

## Scope & Trust Boundaries
AdhikarAI accepts untrusted citizen text, voice transcripts, and binary attachments at `/api/compile` and `/api/clarify`, and communicates with external Gemini and public statutory APIs.

## STRIDE Analysis & Mitigations

| Category | Threat | Mitigation Control | Location |
|---|---|---|---|
| **Spoofing** | Cross-origin CSRF / unauthorized origin calls | Strict `ALLOWED_ORIGINS` validation (`403`) + `OPTIONS` CORS preflight guard | `src/shared/http/api-route-helpers.ts` |
| **Tampering** | Malicious file disguised with spoofed MIME type | Binary magic-byte signature validation (`%PDF-`, PNG, JPEG, WEBP, WAV, MP3, WEBM) returning `415` | `src/shared/validation/magic-bytes.ts` |
| **Tampering** | Prompt injection via citizen notice text | Unicode `NFC`, control-char stripping, angle-bracket escaping, `<untrusted_citizen_input>` XML fencing, regex detection | `src/domain/sanitization/input-sanitizer.ts`, `src/infrastructure/gemini/extraction-prompt.ts` |
| **Information Disclosure** | PII or API key leakage in logs / responses | `redactingLogger` strips emails, phones, SSNs, and Gemini keys; `check-secrets.mjs` enforces 0 hardcoded secrets; `Cache-Control: no-store` on `/api/health` | `src/shared/utilities/redacting-logger.ts`, `src/app/api/health/route.ts` |
| **Denial of Service** | Oversized uploads, API floods, or hanging upstream APIs | `14 MB` cap (`413`), sliding-window rate limiter (`429` + `Retry-After`), `AbortSignal.timeout(4000)`, `VerifierCircuitBreaker` | `src/infrastructure/security/sliding-window-limiter.ts`, `src/infrastructure/verifiers/circuit-breaker.ts` |
| **Elevation of Privilege** | Clickjacking, MIME-sniffing, or XSS | CSP (`frame-ancestors 'none'`), HSTS, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` | `next.config.ts` |
