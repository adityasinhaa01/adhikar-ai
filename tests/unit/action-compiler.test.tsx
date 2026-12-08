import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ActionPlanView } from "@/features/action-compiler/ActionPlanView";
import { ClarificationChatPanel } from "@/features/action-compiler/ClarificationChatPanel";
import { buildStatutoryDeadlineIcs } from "@/features/action-compiler/ics-calendar-builder";
import { buildLocalizedSpeechText } from "@/features/action-compiler/bilingual-presenter";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";

const samplePlan: CompiledAdhikarPlan = {
  planId: "plan-abc",
  generatedAtIso: "2026-06-10T00:00:00.000Z",
  urgency: "CRITICAL",
  extractorMode: "DETERMINISTIC_FALLBACK",
  deadlineSummary: {
    noticeDateIso: "2026-06-01",
    computedDeadlineIso: "2026-06-15",
    daysRemaining: 2,
    isExpired: false,
    goodCauseEligible: false,
    holidaysApplied: ["2026-06-19"],
    ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
    calculationTrace: ["Notice/service date: 2026-06-01", "Window: 10 business day(s)", "Final cutoff: 2026-06-15 (2 day(s) remaining)"],
  },
  documentGap: {
    requiredDocuments: ["Notice", "Income Proof"],
    verifiedPresent: ["Notice"],
    missingDocuments: ["Income Proof"],
  },
  claims: [
    { id: "s1", origin: "VERIFIED_STATUTE_API", statement: "Federal Register rule", citation: "FEDERAL_REGISTER:FR-1" },
    { id: "d1", origin: "DOCUMENT_EXTRACTED", statement: "State Agency", citation: "7 CFR 273.15" },
    { id: "m1", origin: "MISSING_REQUIRED", statement: "Missing Income Proof", citation: "BENEFIT_TERMINATION" },
  ],
  actions: [
    { stepNumber: 1, title: "Submit Appeal", instruction: "Mail signed letter.", deadlineIso: "2026-06-15", requiresHumanSignOff: true },
  ],
  formalAppealDraft: "FORMAL APPEAL LETTER BODY",
  safetyDisclaimer: "Informational only.",
};

describe("ActionPlanView, Bilingual, ICS, Checklist, Print, Legal Aid & Clarify", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("toggles bilingual Hindi/English mode, speaks with hi-IN, downloads .ics, and shows Legal Aid card", () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const utterances: Array<{ lang: string; text: string }> = [];
    vi.stubGlobal("speechSynthesis", { speak: speakMock, cancel: cancelMock });
    vi.stubGlobal("SpeechSynthesisUtterance", vi.fn((text: string) => {
      const u = { lang: "", text };
      utterances.push(u);
      return u;
    }));
    vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:ics"), revokeObjectURL: vi.fn() });

    render(<ActionPlanView plan={samplePlan} cached={true} locationContext="Austin, TX" onRecompileWithDocument={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("SHA-256 Cache Hit");
    expect(screen.getByRole("link", { name: /Find Free Legal Aid/i })).toHaveAttribute("href", expect.stringContaining("Austin%2C%20TX"));

    fireEvent.click(screen.getByRole("button", { name: /Download Calendar Reminder/i }));
    const ics = buildStatutoryDeadlineIcs(samplePlan);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART;VALUE=DATE:20260615");
    expect(ics).toContain("TRIGGER:-PT48H");
    expect(ics).toContain("TRIGGER:-PT24H");
    expect(ics).toContain("DTSTART;VALUE=DATE:20260629");
    expect(ics).toContain("Verify Authority Acknowledgment / Escalate Unanswered Appeal");
    expect(screen.getByText("View date calculation trace")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /हिंदी \/ Bilingual/i }));
    expect(screen.getByText(/वैधानिक समय-सीमा/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /हिंदी में सुनें/i }));
    expect(utterances[0]?.lang).toBe("hi-IN");
    fireEvent.click(screen.getByRole("button", { name: /पढ़ना रोकें/i }));
    expect(cancelMock).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("tab", { name: "Verification Ledger" }));
    fireEvent.click(screen.getByRole("tab", { name: "Verified Statutes" }));
    expect(screen.getByText("Federal Register rule")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Missing Required" }));
    fireEvent.click(screen.getByRole("tab", { name: "Action Plan & Checklist" }));
    fireEvent.click(screen.getByRole("button", { name: /English/i }));
    fireEvent.click(screen.getByRole("button", { name: /Read Action Plan Aloud/i }));
    expect(utterances[1]?.lang).toBe("en-US");
  });

  it("tracks interactive document readiness checklist and prints/exports modal", async () => {
    vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:test"), revokeObjectURL: vi.fn() });
    const printMock = vi.fn();
    vi.stubGlobal("print", printMock);

    render(<ActionPlanView plan={samplePlan} cached={false} locationContext="" onRecompileWithDocument={vi.fn()} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");

    const gapCheckbox = screen.getByRole("checkbox", { name: "Income Proof" });
    fireEvent.click(gapCheckbox);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "2");
    fireEvent.click(gapCheckbox);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");

    const openBtn = screen.getByRole("button", { name: /Review & Export Appeal/i });
    openBtn.focus();
    fireEvent.click(openBtn);
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog.querySelector('input[type="checkbox"]')!);
    await waitFor(() => expect(dialog.querySelector('input[type="checkbox"]')).toBeChecked());
    fireEvent.click(screen.getByRole("button", { name: "Print Formal Letter" }));
    expect(printMock).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Print Official Packet/i }));
    expect(printMock).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: /Download Appeal \(\.txt\)/i }));
    fireEvent.click(screen.getByRole("button", { name: /Download Packet \(\.json\)/i }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.activeElement).toBe(openBtn);
  });

  it("interacts with ClarificationChatPanel quick prompts, errors, and 1-click re-compile", async () => {
    const recompileMock = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              answer: "Income Proof is missing.",
              suggestedDocumentToAdd: "Income Proof",
              groundedCitations: ["FEDERAL_REGISTER:FR-1"],
            }),
            { status: 200 },
          ),
        )
        .mockRejectedValueOnce("clarify-offline"),
    );

    render(<ActionPlanView plan={samplePlan} cached={false} locationContext="" onRecompileWithDocument={recompileMock} chatOpenSignal={1} />);
    fireEvent.submit(screen.getByLabelText(/Ask a question about your compiled plan/i).closest("form")!);
    fireEvent.click(screen.getByRole("button", { name: /Which document should I gather first/i }));

    await waitFor(() => {
      expect(screen.getByText("Income Proof is missing.")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Add to My Gathered Documents/i }));
    expect(recompileMock).toHaveBeenCalledWith("Income Proof");

    fireEvent.change(screen.getByLabelText(/Ask a question about your compiled plan/i), {
      target: { value: "What about my appeal?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Ask$/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Unable to clarify right now.");
    });

    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new Error("Clarify timeout")));
    fireEvent.submit(screen.getByLabelText(/Ask a question about your compiled plan/i).closest("form")!);
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Clarify timeout");
    });
  });

  it("throws when building .ics without deadline and renders pending/moderate states", () => {
    const pendingPlan: CompiledAdhikarPlan = {
      ...samplePlan,
      urgency: "MODERATE",
      extractorMode: "GEMINI_LIVE",
      deadlineSummary: {
        noticeDateIso: null,
        computedDeadlineIso: null,
        daysRemaining: null,
        isExpired: true,
        goodCauseEligible: true,
        holidaysApplied: [],
        ruleApplied: "INSUFFICIENT_DATE_OR_WINDOW",
      },
      documentGap: { requiredDocuments: [], verifiedPresent: [], missingDocuments: [] },
      claims: [],
      actions: [{ ...samplePlan.actions[0]!, requiresHumanSignOff: false }],
    };

    expect(() => buildStatutoryDeadlineIcs(pendingPlan)).toThrow("Cannot generate calendar event");
    const minimalIcs = buildStatutoryDeadlineIcs({
      ...pendingPlan,
      deadlineSummary: { ...pendingPlan.deadlineSummary, computedDeadlineIso: "2026-07-01" },
      claims: [],
      actions: [],
    });
    expect(minimalIcs).toContain("STATUTORY_APPEAL");
    expect(
      buildStatutoryDeadlineIcs({
        ...pendingPlan,
        deadlineSummary: { ...pendingPlan.deadlineSummary, computedDeadlineIso: "2026-07-01" },
        claims: [{ id: "d", origin: "DOCUMENT_EXTRACTED", statement: "Agency", citation: "DOC_CIT" }],
      }),
    ).toContain("DOC_CIT");

    vi.stubGlobal("speechSynthesis", undefined);
    const { unmount } = render(
      <ActionPlanView
        plan={{
          ...pendingPlan,
          deadlineSummary: { ...pendingPlan.deadlineSummary, goodCauseEligible: false },
        }}
        cached={false}
        locationContext=""
        onRecompileWithDocument={vi.fn()}
      />,
    );
    expect(screen.getByText("Window Lapsed")).toBeInTheDocument();
    unmount();
    render(
      <ActionPlanView
        plan={pendingPlan}
        cached={false}
        locationContext=""
        onRecompileWithDocument={vi.fn()}
      />,
    );
    expect(screen.getByText("Eligible (<= 30 days late)")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Find Free Legal Aid/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Read Action Plan Aloud/i }));
    vi.stubGlobal("speechSynthesis", { speak: vi.fn(), cancel: vi.fn() });
    vi.stubGlobal("SpeechSynthesisUtterance", vi.fn(() => ({ lang: "" })));
    fireEvent.click(screen.getByRole("button", { name: /Read Action Plan Aloud/i }));
    fireEvent.click(screen.getByRole("button", { name: /Stop Readout/i }));
    fireEvent.click(screen.getByRole("button", { name: /हिंदी \/ Bilingual/i }));
    fireEvent.click(screen.getByRole("button", { name: /हिंदी में सुनें/i }));
    fireEvent.click(screen.getByRole("tab", { name: "Document Extracted" }));
    expect(screen.getByText("No claims match this provenance filter.")).toBeInTheDocument();

    render(<ClarificationChatPanel plan={null} onRecompileWithDocument={vi.fn()} />);
    expect(screen.getByText("Grounded Civic Rights Chatbot")).toBeInTheDocument();

    const hiFallback = buildLocalizedSpeechText({ ...pendingPlan, actions: [] }, "hi");
    expect(hiFallback).toContain("लिखित अपील जमा करें");
  });
});
