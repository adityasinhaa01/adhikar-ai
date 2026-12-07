import type { ExtractedNoticeEntity } from "@/domain/models/adhikar-types";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";

/** Input payload for multimodal notice entity extraction. */
export interface NoticeExtractionInput {
  readonly sanitizedText: string;
  readonly attachments: readonly AttachmentInput[];
}

/** Structured extraction output and provenance mode returned by a notice extractor. */
export interface NoticeExtractionOutput {
  readonly entity: ExtractedNoticeEntity;
  readonly extractorMode: "GEMINI_LIVE" | "DETERMINISTIC_FALLBACK";
}

/** Application port for extracting structured notice entities from sanitized text and attachments. */
export interface NoticeExtractorPort {
  extract(input: NoticeExtractionInput): Promise<NoticeExtractionOutput>;
}
