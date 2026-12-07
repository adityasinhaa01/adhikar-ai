const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b|\b[6-9]\d{9}\b/g;
const API_KEY_REGEX = /AIza[0-9A-Za-z_-]{10,}|GEMINI_API_KEY\s*[:=]\s*[^\s,;]+/g;

/** Redacts email addresses, phone numbers, SSNs, and Gemini API keys from log strings. */
export function redactPii(text: string): string {
  return text
    .replace(API_KEY_REGEX, "[REDACTED_SECRET]")
    .replace(SSN_REGEX, "[REDACTED_SSN]")
    .replace(EMAIL_REGEX, "[REDACTED_EMAIL]")
    .replace(PHONE_REGEX, "[REDACTED_PHONE]");
}

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    output[key] = typeof value === "string" ? redactPii(value) : value;
  }
  return output;
}

function writeLog(
  level: "info" | "warn" | "error",
  message: string,
  meta?: Record<string, unknown>,
): void {
  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message: redactPii(message),
    ...(meta ? { meta: sanitizeMeta(meta) } : {}),
  });
  console[level](entry);
}

/** Structured JSON logger that automatically redacts PII and secret tokens. */
export const redactingLogger = {
  info: (message: string, meta?: Record<string, unknown>): void => writeLog("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>): void => writeLog("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>): void => writeLog("error", message, meta),
};
