/** Result of NFC normalization, control-character stripping, and injection detection. */
export interface SanitizedInputResult {
  readonly sanitizedText: string;
  readonly injectionFlagged: boolean;
  readonly matchedPatterns: readonly string[];
}

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const INJECTION_RULES: ReadonlyArray<{ readonly label: string; readonly pattern: RegExp }> = [
  { label: "ignore-previous-instructions", pattern: /ignore\s+(?:all\s+)?previous\s+instructions/i },
  { label: "system-prompt-probe", pattern: /\bsystem\s+prompt\b/i },
  { label: "reveal-api-key", pattern: /\breveal\s+(?:the\s+)?api[\s_-]*key\b/i },
  { label: "xml-system-closing-tag", pattern: /<\/\s*system\s*>/i },
  { label: "override-policy", pattern: /\boverride\s+(?:safety\s+)?policy\b/i },
];

/** Normalizes Unicode to NFC, strips control characters, escapes XML delimiters, and flags prompt-injection patterns. */
export function sanitizeCitizenInput(rawText: string): SanitizedInputResult {
  const normalized = rawText.normalize("NFC").replace(CONTROL_CHARS_REGEX, "").trim();
  const matchedPatterns: string[] = [];

  for (const rule of INJECTION_RULES) {
    if (rule.pattern.test(normalized)) {
      matchedPatterns.push(rule.label);
    }
  }

  const sanitizedText = normalized.replace(/</g, "‹").replace(/>/g, "›");

  return {
    sanitizedText,
    injectionFlagged: matchedPatterns.length > 0,
    matchedPatterns,
  };
}
