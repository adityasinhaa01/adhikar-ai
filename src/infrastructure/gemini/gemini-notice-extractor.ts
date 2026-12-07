import { GoogleGenAI, type Part } from "@google/genai";
import type {
  NoticeExtractionInput,
  NoticeExtractionOutput,
  NoticeExtractorPort,
} from "@/application/ports/notice-extractor-port";
import { extractNoticeDeterministically } from "@/domain/policies/offline-fallback-extractor";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { ExtractedNoticeEntitySchema } from "@/shared/validation/compile-schemas";
import {
  buildUntrustedUserPrompt,
  EXTRACTION_SYSTEM_INSTRUCTION,
  GEMINI_RESPONSE_SCHEMA,
} from "@/infrastructure/gemini/extraction-prompt";

interface GeminiExtractorConfig {
  readonly apiKey?: string | undefined;
  readonly model: string;
}

function toInlineParts(input: NoticeExtractionInput): Part[] {
  const parts: Part[] = [{ text: buildUntrustedUserPrompt(input.sanitizedText) }];
  for (const attachment of input.attachments) {
    const cleanBase64 = attachment.base64Data.replace(/^data:[^;]+;base64,/, "").trim();
    parts.push({
      inlineData: {
        mimeType: attachment.mimeType,
        data: cleanBase64,
      },
    });
  }
  return parts;
}

/** Multimodal notice extractor powered by `@google/genai` with deterministic offline fallback. */
export class GeminiNoticeExtractor implements NoticeExtractorPort {
  private readonly apiKey?: string | undefined;
  private readonly model: string;

  public constructor(config: GeminiExtractorConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model;
  }

  public async extract(input: NoticeExtractionInput): Promise<NoticeExtractionOutput> {
    if (!this.apiKey) {
      return {
        entity: extractNoticeDeterministically(input.sanitizedText),
        extractorMode: "DETERMINISTIC_FALLBACK",
      };
    }

    try {
      const ai = new GoogleGenAI({ apiKey: this.apiKey });
      const response = await ai.models.generateContent({
        model: this.model,
        contents: toInlineParts(input),
        config: {
          systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
          temperature: 0.1,
        },
      });

      const rawJson = response.text;
      if (!rawJson) {
        throw new Error("Empty response text from Gemini API");
      }

      const entity = ExtractedNoticeEntitySchema.parse(JSON.parse(rawJson));
      return { entity, extractorMode: "GEMINI_LIVE" };
    } catch (error) {
      redactingLogger.warn("Gemini extraction failed; falling back to deterministic extractor", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return {
        entity: extractNoticeDeterministically(input.sanitizedText),
        extractorMode: "DETERMINISTIC_FALLBACK",
      };
    }
  }
}
