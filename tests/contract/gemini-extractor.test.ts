import { describe, expect, it, vi, beforeEach } from "vitest";
import { GeminiNoticeExtractor } from "@/infrastructure/gemini/gemini-notice-extractor";

const generateContentMock = vi.fn();

vi.mock("@google/genai", () => ({
  Type: {
    OBJECT: "OBJECT",
    STRING: "STRING",
    INTEGER: "INTEGER",
    BOOLEAN: "BOOLEAN",
    ARRAY: "ARRAY",
    NUMBER: "NUMBER",
  },
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: generateContentMock,
    },
  })),
}));

describe("GeminiNoticeExtractor contract", () => {
  beforeEach(() => {
    generateContentMock.mockReset();
  });

  it("uses deterministic fallback immediately when apiKey is missing", async () => {
    const extractor = new GeminiNoticeExtractor({ model: "gemini-3.5-flash-lite" });
    const result = await extractor.extract({
      sanitizedText: "SNAP benefit termination notice dated 2026-06-01, appeal within 10 business days.",
      attachments: [],
    });

    expect(result.extractorMode).toBe("DETERMINISTIC_FALLBACK");
    expect(result.entity.noticeCategory).toBe("BENEFIT_TERMINATION");
    expect(generateContentMock).not.toHaveBeenCalled();
  });

  it("calls @google/genai with XML-fenced prompt and multimodal inlineData parts", async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        noticeCategory: "EVICTION_OR_HOUSING",
        issuingAuthority: "Metro Housing Authority",
        noticeDateIso: "2026-06-01",
        responseWindowDays: 5,
        businessDaysOnly: true,
        statutoryCitation: "24 C.F.R. 966.4",
        statedReason: "Alleged lease violation",
        submittedDocuments: ["Signed lease"],
        vulnerableIndicators: [],
        confidenceScore: 0.94,
      }),
    });

    const extractor = new GeminiNoticeExtractor({
      apiKey: "test-key",
      model: "gemini-3.5-flash-lite",
    });

    const result = await extractor.extract({
      sanitizedText: "Eviction notice",
      attachments: [
        {
          name: "notice.png",
          mimeType: "image/png",
          base64Data: "data:image/png;base64,iVBORw0KGgo=",
        },
      ],
    });

    expect(result.extractorMode).toBe("GEMINI_LIVE");
    expect(result.entity.issuingAuthority).toBe("Metro Housing Authority");
    const callArg = generateContentMock.mock.calls[0]?.[0];
    expect(callArg.model).toBe("gemini-3.5-flash-lite");
    expect(callArg.contents[0].text).toContain("<untrusted_citizen_input>");
    expect(callArg.contents[1].inlineData).toEqual({
      mimeType: "image/png",
      data: "iVBORw0KGgo=",
    });
  });

  it("falls back gracefully when Gemini returns empty text or throws", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    generateContentMock.mockResolvedValueOnce({ text: "" });
    const extractor = new GeminiNoticeExtractor({
      apiKey: "test-key",
      model: "gemini-3.5-flash-lite",
    });

    const res1 = await extractor.extract({ sanitizedText: "Utility shutoff", attachments: [] });
    expect(res1.extractorMode).toBe("DETERMINISTIC_FALLBACK");

    generateContentMock.mockRejectedValueOnce("Non-error rejection");
    const res2 = await extractor.extract({ sanitizedText: "Disability denial", attachments: [] });
    expect(res2.extractorMode).toBe("DETERMINISTIC_FALLBACK");
    warnSpy.mockRestore();
  });
});
