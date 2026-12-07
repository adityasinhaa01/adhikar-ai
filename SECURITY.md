# Security Policy & Controls

## Threat Model & Defenses

See the full STRIDE analysis in [docs/threat-model.md](docs/threat-model.md).

AdhikarAI processes untrusted citizen-uploaded documents, audio, and free-text descriptions alongside external statutory APIs. The following defense-in-depth controls are enforced:

1. **Magic-Byte Binary Signature Validation (`src/shared/validation/magic-bytes.ts`)**
   - Every uploaded attachment is decoded and checked against leading binary signatures (`%PDF-`, PNG, JPEG, WEBP `RIFF....WEBP`, WAV `RIFF....WAVE`, MP3 `ID3` / MPEG frame sync, WEBM).
   - Mismatches between declared MIME type and binary bytes are rejected with HTTP `415 INVALID_FILE_SIGNATURE`.

2. **Prompt-Injection Fencing & Unicode Normalization (`src/domain/sanitization/input-sanitizer.ts`, `src/infrastructure/gemini/extraction-prompt.ts`)**
   - Citizen text is normalized using Unicode `NFC`, stripped of ASCII control characters, and angle-bracket escaped (`<` → `‹`, `>` → `›`).
   - Known injection patterns (`ignore previous instructions`, `system prompt`, `reveal api key`, `</system>`, `override policy`) are flagged and logged in the Epistemic Provenance Ledger.
   - All citizen text is enclosed in `<untrusted_citizen_input>` XML delimiters.

3. **API Boundary & Rate Limiting (`src/app/api/compile/route.ts`, `src/infrastructure/security/sliding-window-limiter.ts`)**
   - Origin allowlist validation (`ALLOWED_ORIGINS`, HTTP `403`).
   - 14 MB payload size enforcement (HTTP `413`).
   - Sliding-window rate limiter returning HTTP `429` with `Retry-After` seconds.
   - Strict Zod schema validation (HTTP `400`).

4. **HTTP Security Headers (`next.config.ts` & `/api/health`)**
   - Enforces `Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Cache-Control: no-store` on `/api/health`.

5. **PII Redaction & Secret Scanning (`src/shared/utilities/redacting-logger.ts`, `scripts/check-secrets.mjs`)**
   - Emails, phone numbers, SSNs, and API keys (`AIza...`, `GEMINI_API_KEY=...`) are redacted before structured JSON logging.
   - `npm run security:check` scans the repository for hardcoded credentials.
