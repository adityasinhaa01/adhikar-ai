import { describe, expect, it, vi, beforeEach } from "vitest";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import { GeminiClarifyAssistant } from "@/infrastructure/gemini/gemini-clarify-assistant";

const generateContentMock = vi.fn();

vi.mock("@google/genai", () => ({
  Type: { OBJECT: "OBJECT", STRING: "STRING", ARRAY: "ARRAY" },
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: { generateContent: generateContentMock },
  })),
}));

const samplePlan: CompiledAdhikarPlan = {
  planId: "p-1",
  generatedAtIso: "2026-06-10T00:00:00.000Z",
  urgency: "CRITICAL",
  extractorMode: "DETERMINISTIC_FALLBACK",
  deadlineSummary: {
    noticeDateIso: "2026-06-01",
    computedDeadlineIso: "2026-06-15",
    daysRemaining: 2,
    isExpired: false,
    goodCauseEligible: false,
    holidaysApplied: [],
    ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
  },
  documentGap: {
    requiredDocuments: ["Written notice", "Recent household income proof"],
    verifiedPresent: ["Written notice"],
    missingDocuments: ["Recent household income proof"],
  },
  claims: [
    { id: "s1", origin: "VERIFIED_STATUTE_API", statement: "Fair hearing rule", citation: "FEDERAL_REGISTER:FR-1" },
  ],
  actions: [
    { stepNumber: 1, title: "Submit Appeal", instruction: "Send letter.", deadlineIso: "2026-06-15", requiresHumanSignOff: true },
  ],
  formalAppealDraft: "APPEAL",
  safetyDisclaimer: "Informational only.",
};

describe("GeminiClarifyAssistant contract", () => {
  beforeEach(() => {
    generateContentMock.mockReset();
  });

  it("answers deterministically offline for document match, priority, deadline, summary, and out-of-scope", async () => {
    const assistant = new GeminiClarifyAssistant({ model: "gemini-3.5-flash-lite" });

    const docFound = await assistant.clarify({
      plan: samplePlan,
      sanitizedQuestion: "I already have my household income proof ready",
      history: [],
    });
    expect(docFound.suggestedDocumentToAdd).toBe("Recent household income proof");

    const firstDoc = await assistant.clarify({
      plan: samplePlan,
      sanitizedQuestion: "Which document should I gather first?",
      history: [],
    });
    expect(firstDoc.answer).toContain("Recent household income proof");
    expect(firstDoc.suggestedDocumentToAdd).toBeNull();

    const deadlineRes = await assistant.clarify({
      plan: samplePlan,
      sanitizedQuestion: "What if I miss the deadline?",
      history: [],
    });
    expect(deadlineRes.answer).toContain("2026-06-15");

    const summaryRes = await assistant.clarify({
      plan: samplePlan,
      sanitizedQuestion: "Summarize my legal rights in simple words",
      history: [],
    });
    expect(summaryRes.answer).toContain("CRITICAL");

    const outOfScope = await assistant.clarify({
      plan: samplePlan,
      sanitizedQuestion: "I have my passport ready, what is the weather?",
      history: [],
    });
    expect(outOfScope.answer).toContain("not verified in the compiled notice");
  });

  it("handles good-cause/missing-deadline/no-missing-docs offline branches", async () => {
    const assistant = new GeminiClarifyAssistant({ model: "gemini-3.5-flash-lite" });
    const altPlan: CompiledAdhikarPlan = {
      ...samplePlan,
      deadlineSummary: {
        ...samplePlan.deadlineSummary,
        computedDeadlineIso: null,
      },
      documentGap: { requiredDocuments: ["A"], verifiedPresent: ["A"], missingDocuments: [] },
      actions: [],
    };

    expect((await assistant.clarify({ plan: altPlan, sanitizedQuestion: "gather document?", history: [] })).answer).toContain("appear present");
    expect((await assistant.clarify({ plan: altPlan, sanitizedQuestion: "what deadline?", history: [] })).answer).toContain("No exact statutory deadline");
    expect((await assistant.clarify({ plan: altPlan, sanitizedQuestion: "summarize plan", history: [] })).answer).toContain("Submit written appeal");

    const gcPlan: CompiledAdhikarPlan = {
      ...samplePlan,
      deadlineSummary: { ...samplePlan.deadlineSummary, goodCauseEligible: true },
    };
    expect((await assistant.clarify({ plan: gcPlan, sanitizedQuestion: "late deadline?", history: [] })).answer).toContain("30-day good-cause");
  });

  it("calls @google/genai when apiKey is set and falls back on error", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        answer: "Grounded answer.",
        suggestedDocumentToAdd: null,
        groundedCitations: ["FEDERAL_REGISTER:FR-1"],
      }),
    });

    const assistant = new GeminiClarifyAssistant({ apiKey: "test-key", model: "gemini-3.5-flash-lite" });
    const live = await assistant.clarify({ plan: samplePlan, sanitizedQuestion: "Explain deadline", history: [] });
    expect(live.answer).toBe("Grounded answer.");
    expect(generateContentMock.mock.calls[0]?.[0].contents[0].text).toContain("<untrusted_citizen_question>");

    generateContentMock.mockResolvedValueOnce({ text: "" });
    expect((await assistant.clarify({ plan: samplePlan, sanitizedQuestion: "deadline?", history: [] })).answer).toContain("2026-06-15");

    generateContentMock.mockRejectedValueOnce("non-error");
    expect((await assistant.clarify({ plan: samplePlan, sanitizedQuestion: "deadline?", history: [] })).answer).toContain("2026-06-15");
    warnSpy.mockRestore();
  });
});
