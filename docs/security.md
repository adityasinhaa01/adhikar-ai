# Security Architecture

- **Magic-Byte Binary Signature Validation (`src/shared/validation/magic-bytes.ts`)**: Verifies `%PDF-`, PNG, JPEG, WEBP, WAV, MP3, and WEBM binary headers against declared MIME types, rejecting mismatches with HTTP `415 INVALID_FILE_SIGNATURE`.
- **Prompt-Injection Fencing (`src/domain/sanitization/input-sanitizer.ts`, `src/infrastructure/gemini/extraction-prompt.ts`)**: Performs Unicode NFC normalization, ASCII control-character stripping, angle-bracket escaping (`<` -> `‹`, `>` -> `›`), regex detection of injection attempts, and wraps citizen text in `<untrusted_citizen_input>` tags.
- **Origin & Payload Controls (`src/app/api/compile/route.ts`)**: Enforces `ALLOWED_ORIGINS` (`403`), 14 MB payload cap (`413`), sliding-window rate limiting (`429` with `Retry-After`), and Zod validation (`400`).
- **HTTP Security Headers (`next.config.ts`)**: Sets `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **PII-Redacting Structured Logger (`src/shared/utilities/redacting-logger.ts`)**: Redacts emails, phone numbers, SSNs, and API keys before emitting JSON logs.
- **Secret Scanning (`scripts/check-secrets.mjs`)**: Automated repository scan for leaked credentials.
