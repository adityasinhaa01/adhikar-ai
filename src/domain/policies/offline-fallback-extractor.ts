import type { ExtractedNoticeEntity, NoticeCategory } from "@/domain/models/adhikar-types";

const CATEGORY_MATCHERS: ReadonlyArray<{ readonly category: NoticeCategory; readonly regex: RegExp }> = [
  { category: "BENEFIT_TERMINATION", regex: /\b(snap|medicaid|tanf|benefits?|termination|food\s+stamps)\b/i },
  { category: "WAGE_OR_UTILITY", regex: /\b(shutoff|utility|electric|gas|water|wage|unpaid)\b/i },
  { category: "EVICTION_OR_HOUSING", regex: /\b(evict|eviction|housing|landlord|lease|cure\s+or\s+quit)\b/i },
  { category: "DISABILITY_DENIAL", regex: /\b(disability|ssi|ssdi|impairment|ssa)\b/i },
];

const VULNERABILITY_PATTERNS: ReadonlyArray<{ readonly label: string; readonly regex: RegExp }> = [
  { label: "Home oxygen / life-support medical equipment", regex: /\b(oxygen|life[\s-]?support|ventilator|dialysis)\b/i },
  { label: "Acute utility shutoff risk", regex: /\b(shutoff|disconnection|48[\s-]?hour)\b/i },
  { label: "Imminent eviction risk", regex: /\bimminent\s+eviction\b/i },
  { label: "Minor children or elderly dependent in household", regex: /\b(child|children|infant|elderly|senior)\b/i },
];

function detectCategory(text: string): NoticeCategory {
  for (const matcher of CATEGORY_MATCHERS) {
    if (matcher.regex.test(text)) return matcher.category;
  }
  return "OTHER";
}

function extractNoticeDate(text: string): string | null {
  const match = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  return match?.[1] ?? null;
}

function extractWindowDays(text: string): { readonly days: number | null; readonly businessOnly: boolean } {
  const match = text.match(/\b(\d{1,3})\s+(business|working|calendar)?\s*days?\b/i);
  if (!match?.[1]) return { days: null, businessOnly: false };
  const days = Number.parseInt(match[1], 10);
  const qualifier = match[2]?.toLowerCase();
  return { days, businessOnly: qualifier === "business" || qualifier === "working" };
}

function extractSubmittedDocs(text: string): readonly string[] {
  const docs: string[] = [];
  if (/\bnotice|letter\b/i.test(text)) docs.push("Written official notice letter");
  if (/\bpaystub|income\s+proof\b/i.test(text) && !/\bmissing\b[^.\n]*\b(paystub|income)\b/i.test(text)) {
    docs.push("Recent household income proof");
  }
  if (/\bphoto\s+id|identification|driver/i.test(text)) docs.push("Government-issued photo identification");
  if (/\blease\b/i.test(text)) docs.push("Signed lease agreement");
  return docs;
}

function extractAuthority(text: string): string {
  const match = text.match(/(?:from|by|authority|agency)\s*[:-]\s*([^\n.;]{3,60})/i);
  if (!match) return "Issuing Administrative Agency";
  return (match[1] as string).trim();
}

/** Deterministically extracts notice category, authority, date, response window, citations, and vulnerabilities offline. */
export function extractNoticeDeterministically(sanitizedText: string): ExtractedNoticeEntity {
  const noticeCategory = detectCategory(sanitizedText);
  const noticeDateIso = extractNoticeDate(sanitizedText);
  const { days, businessOnly } = extractWindowDays(sanitizedText);
  const vulnerableIndicators = VULNERABILITY_PATTERNS.filter((p) => p.regex.test(sanitizedText)).map(
    (p) => p.label,
  );
  const citationMatch = sanitizedText.match(/\b(\d+\s+C\.?F\.?R\.?\s+[\d.]+|\d+\s+U\.?S\.?C\.?\s+[\d.]+)\b/i);

  return {
    noticeCategory,
    issuingAuthority: extractAuthority(sanitizedText),
    noticeDateIso,
    responseWindowDays: days,
    businessDaysOnly: businessOnly,
    statutoryCitation: citationMatch?.[1] ?? null,
    statedReason: sanitizedText.slice(0, 140) || "Adverse administrative action",
    submittedDocuments: extractSubmittedDocs(sanitizedText),
    vulnerableIndicators,
    confidenceScore: noticeCategory === "OTHER" ? 0.45 : 0.78,
  };
}
