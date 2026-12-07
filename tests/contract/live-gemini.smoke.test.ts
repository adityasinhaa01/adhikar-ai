import { describe, expect, it } from "vitest";
import { GeminiNoticeExtractor } from "@/infrastructure/gemini/gemini-notice-extractor";

const hasLiveKey = Boolean(process.env.GEMINI_API_KEY?.trim());

describe.skipIf(!hasLiveKey)("Live Gemini API smoke test", () => {
  it("extracts structured notice JSON from gemini-3.5-flash-lite", async () => {
    const extractor = new GeminiNoticeExtractor({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite",
    });

    const result = await extractor.extract({
      sanitizedText: "From: State SNAP Office. Notice dated 2026-06-01. Appeal within 10 business days.",
      attachments: [],
    });

    expect(result.extractorMode).toBe("GEMINI_LIVE");
    expect(result.entity.noticeCategory).toBe("BENEFIT_TERMINATION");
  });
});
