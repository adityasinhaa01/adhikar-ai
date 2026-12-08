import type { ExtractedNoticeEntity } from "@/domain/models/adhikar-types";

/** Checks whether extracted reference numbers and dates are grounded verbatim in the normalized source text. */
export function groundExtractionToSource(
  rawText: string,
  notice: ExtractedNoticeEntity,
): readonly string[] {
  const normalized = rawText.normalize("NFC").toLowerCase();
  const warnings: string[] = [];

  if (notice.referenceNumber && !normalized.includes(notice.referenceNumber.toLowerCase())) {
    warnings.push(
      `Extracted reference "${notice.referenceNumber}" was not found verbatim in the source notice; verify before filing.`,
    );
  }

  if (notice.noticeDateIso && !normalized.includes(notice.noticeDateIso)) {
    warnings.push(
      `Extracted notice date "${notice.noticeDateIso}" was not found verbatim in ISO format in the source text.`,
    );
  }

  return warnings;
}
