/** Result of client-side PII tokenization before network transmission. */
interface PiiTokenizationResult {
  readonly sanitizedText: string;
  readonly vault: Readonly<Record<string, string>>;
}

const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/g;
const NATIONAL_ID_PATTERN = /\b\d{4}\s?\d{4}\s?\d{4}\b/g;
const PHONE_PATTERN = /(?:\+\d{1,3}[-.\s])?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

function maskPattern(
  text: string,
  pattern: RegExp,
  prefix: string,
  vault: Record<string, string>,
  counter: { count: number },
): string {
  return text.replace(pattern, (match) => {
    counter.count += 1;
    const token = `[[${prefix}_${counter.count}]]`;
    vault[token] = match;
    return token;
  });
}

/** Masks SSNs, 12-digit national IDs, phone numbers, and emails with deterministic local vault tokens. */
export function tokenizeClientPii(rawText: string): PiiTokenizationResult {
  const vault: Record<string, string> = {};
  const idCounter = { count: 0 };
  const phoneCounter = { count: 0 };
  const emailCounter = { count: 0 };

  let masked = maskPattern(rawText, SSN_PATTERN, "PII_ID", vault, idCounter);
  masked = maskPattern(masked, NATIONAL_ID_PATTERN, "PII_ID", vault, idCounter);
  masked = maskPattern(masked, PHONE_PATTERN, "PII_PHONE", vault, phoneCounter);
  masked = maskPattern(masked, EMAIL_PATTERN, "PII_EMAIL", vault, emailCounter);

  return { sanitizedText: masked, vault };
}

/** Restores client-side PII tokens back to their original values for local review and export. */
export function rehydrateClientPii(text: string, vault: Readonly<Record<string, string>>): string {
  let restored = text;
  for (const [token, original] of Object.entries(vault)) {
    restored = restored.split(token).join(original);
  }
  return restored;
}
