import type { ExtractedNoticeEntity, ProceduralDefect } from "@/domain/models/adhikar-types";

const COERCIVE_WAIVER_REGEX = /forfeit.*appeal|waive.*right|no right to contest/i;
const DOCKET_REF_REGEX = /\b(?:case|docket|ref|claim)\b\s*[:#-]?\s*[a-z0-9-]{4,}/i;

/** Audits an extracted notice and raw text for truncated deadlines, coercive waivers, and missing docket IDs. */
export function auditNoticeValidity(
  notice: ExtractedNoticeEntity,
  rawText: string,
): readonly ProceduralDefect[] {
  const defects: ProceduralDefect[] = [];
  const windowDays = notice.responseWindowDays ?? 0;

  if (windowDays > 0 && windowDays < 10) {
    defects.push({
      code: "TRUNCATED_WINDOW",
      severity: "HIGH",
      summary: `Abbreviated ${windowDays}-day response window may violate standard statutory notice minimums.`,
      legalBasis: "Due Process / 7 C.F.R. § 273.15",
    });
  }

  if (COERCIVE_WAIVER_REGEX.test(rawText)) {
    defects.push({
      code: "COERCIVE_WAIVER",
      severity: "HIGH",
      summary: "Notice contains unilateral waiver or coercive forfeiture language restricting appeal rights.",
      legalBasis: "Administrative Due Process Anti-Waiver Principle",
    });
  }

  if (!notice.referenceNumber && !DOCKET_REF_REGEX.test(rawText)) {
    defects.push({
      code: "MISSING_DOCKET_REF",
      severity: "MEDIUM",
      summary: "Notice lacks an explicit case, docket, or claim reference identifier.",
      legalBasis: "Administrative Record Traceability Standard",
    });
  }

  return defects;
}
