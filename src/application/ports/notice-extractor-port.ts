import type { ExtractedNoticeEntity } from "@/domain/models/adhikar-types";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";

export interface NoticeExtractionInput {
  readonly sanitizedText: string;
  readonly attachments: readonly AttachmentInput[];
}

export interface NoticeExtractionOutput {
  readonly entity: ExtractedNoticeEntity;
  readonly extractorMode: "GEMINI_LIVE" | "DETERMINISTIC_FALLBACK";
}

export interface NoticeExtractorPort {
  extract(input: NoticeExtractionInput): Promise<NoticeExtractionOutput>;
}
