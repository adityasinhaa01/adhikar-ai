import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { CompiledAdhikarPlan, ExtractedNoticeEntity } from "@/domain/models/adhikar-types";
import { compileAppealPacket } from "@/domain/policies/appeal-packet-compiler";
import { applyClarificationPatch } from "@/domain/policies/clarification-patcher";
import { auditNoticeValidity } from "@/domain/policies/notice-validity-auditor";
import { groundExtractionToSource } from "@/domain/sanitization/ground-extraction";
import { sanitizeCitizenInput } from "@/domain/sanitization/input-sanitizer";
import { buildOfflineClarification } from "@/infrastructure/gemini/clarify-prompt-helpers";
import { EpistemicLedger } from "@/features/action-compiler/EpistemicLedger";
import { ClarificationChatPanel } from "@/features/action-compiler/ClarificationChatPanel";

const sampleEntity: ExtractedNoticeEntity = {
  noticeCategory: "BENEFIT_TERMINATION",
  issuingAuthority: "State DHS",
  noticeDateIso: "2026-06-01",
  responseWindowDays: 5,
  businessDaysOnly: true,
  statutoryCitation: "7 C.F.R. § 273.15",
  referenceNumber: null,
  statedReason: "Missed interview",
  submittedDocuments: ["Photo ID"],
  vulnerableIndicators: [],
  confidenceScore: 0.9,
};

const basePlan: CompiledAdhikarPlan = {
  planId: "p-1",
  generatedAtIso: "2026-06-05T00:00:00.000Z",
  urgency: "MODERATE",
  extractorMode: "DETERMINISTIC_FALLBACK",
  deadlineSummary: {
    noticeDateIso: "2026-06-01",
    computedDeadlineIso: "2026-06-15",
    daysRemaining: 10,
    isExpired: false,
    goodCauseEligible: false,
    holidaysApplied: [],
    ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
  },
  documentGap: {
    requiredDocuments: ["Photo ID", "Income Proof", "Lease Agreement"],
    verifiedPresent: ["Photo ID"],
    missingDocuments: ["Income Proof", "Lease Agreement"],
  },
  claims: [{ id: "c1", origin: "DOCUMENT_EXTRACTED", statement: "State DHS", citation: "7 C.F.R. § 273.15" }],
  actions: [{ stepNumber: 1, title: "Submit Appeal", instruction: "Send letter.", deadlineIso: "2026-06-15", requiresHumanSignOff: true }],
  formalAppealDraft: "APPEAL DRAFT",
  safetyDisclaimer: "Informational only.",
};

describe("applyClarificationPatch", () => {
  it("resolves matching missing documents, recalculates deadline/urgency, and appends clarified facts", () => {
    const patched = applyClarificationPatch(
      basePlan,
      {
        resolvedDocumentIds: ["income", "unrelated"],
        correctedServiceDateIso: "2026-06-02",
        additionalFacts: ["Envelope postmarked June 2", "Witness present"],
      },
      "2026-06-13",
    );

    expect(patched.documentGap.verifiedPresent).toEqual(["Photo ID", "Income Proof"]);
    expect(patched.documentGap.missingDocuments).toEqual(["Lease Agreement"]);
    expect(patched.deadlineSummary.noticeDateIso).toBe("2026-06-02");
    expect(patched.urgency).toBe("CRITICAL");
    expect(patched.formalAppealDraft).toContain("\n\nCLARIFIED FACTUAL BASIS:\n- Envelope postmarked June 2\n- Witness present");
    expect(patched.claims[1]?.id).toBe("clarified-fact-2");
    expect(patched.claims[1]?.origin).toBe("USER_REPORTED");
    expect(patched.claims[1]?.citation).toBe("CLARIFICATION_PATCH");
    expect(patched.claims[2]?.id).toBe("clarified-fact-3");
  });

  it("handles exact 10-day HIGH boundary, >10-day MODERATE preservation, default todayIso, and empty patches", () => {
    const calPlan = { ...basePlan, deadlineSummary: { ...basePlan.deadlineSummary, ruleApplied: "CALENDAR_DAYS" } };
    const tenDayBoundary = applyClarificationPatch(calPlan, { correctedServiceDateIso: "2026-06-02" }, "2026-06-02");
    expect(tenDayBoundary.urgency).toBe("HIGH");

    const elevenDayBoundary = applyClarificationPatch(calPlan, { correctedServiceDateIso: "2026-06-10" }, "2026-06-05");
    expect(elevenDayBoundary.urgency).toBe("MODERATE");

    const defaultToday = applyClarificationPatch(basePlan, { correctedServiceDateIso: "2026-06-02" });
    expect(defaultToday.deadlineSummary.ruleApplied).not.toBe("INVALID_ISO_DATE_FORMAT");

    const invalidDatePatched = applyClarificationPatch(basePlan, { correctedServiceDateIso: "bad-date" }, "2026-06-05");
    expect(invalidDatePatched.urgency).toBe("MODERATE");

    const undefinedPatch = applyClarificationPatch(basePlan, {});
    expect(undefinedPatch.claims).toHaveLength(1);
    const emptyPatch = applyClarificationPatch(basePlan, { resolvedDocumentIds: [], additionalFacts: [] });
    expect(emptyPatch.documentGap.verifiedPresent).toEqual(["Photo ID"]);
    expect(emptyPatch.documentGap.missingDocuments).toEqual(["Income Proof", "Lease Agreement"]);
    expect(emptyPatch.claims).toHaveLength(1);
    expect(emptyPatch.formalAppealDraft).toBe("APPEAL DRAFT");

    const leasePatch = applyClarificationPatch(basePlan, { resolvedDocumentIds: ["lease agreement"] });
    expect(leasePatch.documentGap.missingDocuments).toEqual(["Income Proof"]);
  });
});

describe("auditNoticeValidity & groundExtractionToSource & citation gating", () => {
  it("detects TRUNCATED_WINDOW, COERCIVE_WAIVER, and MISSING_DOCKET_REF with full metadata", () => {
    const defects = auditNoticeValidity(sampleEntity, "You forfeit your appeal and waive your right to contest.");
    expect(defects).toEqual([
      {
        code: "TRUNCATED_WINDOW",
        severity: "HIGH",
        summary: "Abbreviated 5-day response window may violate standard statutory notice minimums.",
        legalBasis: "Due Process / 7 C.F.R. § 273.15",
      },
      {
        code: "COERCIVE_WAIVER",
        severity: "HIGH",
        summary: "Notice contains unilateral waiver or coercive forfeiture language restricting appeal rights.",
        legalBasis: "Administrative Due Process Anti-Waiver Principle",
      },
      {
        code: "MISSING_DOCKET_REF",
        severity: "MEDIUM",
        summary: "Notice lacks an explicit case, docket, or claim reference identifier.",
        legalBasis: "Administrative Record Traceability Standard",
      },
    ]);

    const cleanNotice: ExtractedNoticeEntity = { ...sampleEntity, responseWindowDays: 10, referenceNumber: "CASE-9981" };
    expect(auditNoticeValidity(cleanNotice, "ref 1234 standard notice.")).toEqual([]);
    expect(auditNoticeValidity({ ...sampleEntity, responseWindowDays: 0 }, "case#12345")).toEqual([]);
    expect(auditNoticeValidity({ ...sampleEntity, responseWindowDays: null }, "docket AB12")).toEqual([]);
    expect(auditNoticeValidity({ ...sampleEntity, responseWindowDays: 10 }, "case: 123").map((d) => d.code)).toEqual([
      "MISSING_DOCKET_REF",
    ]);
    expect(auditNoticeValidity({ ...sampleEntity, responseWindowDays: 10 }, "case!! 1234").map((d) => d.code)).toEqual([
      "MISSING_DOCKET_REF",
    ]);
    expect(auditNoticeValidity({ ...sampleEntity, responseWindowDays: 10 }, "waive your right case: 1234").map((d) => d.code)).toEqual([
      "COERCIVE_WAIVER",
    ]);
  });

  it("flags ungrounded referenceNumber and noticeDateIso with exact text and passes when grounded", () => {
    const ungrounded = groundExtractionToSource("Notice text without ID or ISO date", {
      ...sampleEntity,
      referenceNumber: "REF-777",
    });
    expect(ungrounded[0]).toContain('Extracted reference "REF-777"');
    expect(ungrounded[1]).toContain('Extracted notice date "2026-06-01"');

    const grounded = groundExtractionToSource("Notice dated 2026-06-01 with ref REF-777", {
      ...sampleEntity,
      referenceNumber: "REF-777",
    });
    expect(grounded).toEqual([]);
  });

  it("appends [VERIFY CITATION BEFORE FILING] and Ground 1 procedural defects in compiled draft", () => {
    const defects = auditNoticeValidity(sampleEntity, "You forfeit your appeal.");
    const compiled = compileAppealPacket({
      planId: "p-gate",
      generatedAtIso: "2026-06-05T00:00:00.000Z",
      extractorMode: "DETERMINISTIC_FALLBACK",
      entity: sampleEntity,
      deadlineSummary: basePlan.deadlineSummary,
      documentGap: basePlan.documentGap,
      urgency: "HIGH",
      verifiedStatutes: [],
      sanitization: sanitizeCitizenInput("You forfeit your appeal."),
      proceduralDefects: defects,
      groundingWarnings: ["Date ungrounded"],
    });

    expect(compiled.formalAppealDraft).toContain("7 C.F.R. § 273.15 [VERIFY CITATION BEFORE FILING]");
    expect(compiled.formalAppealDraft).toContain(
      "GROUND 1 — PROCEDURAL DEFECTS DETECTED: [TRUNCATED_WINDOW] Abbreviated 5-day response window may violate standard statutory notice minimums. [COERCIVE_WAIVER]",
    );
    expect(compiled.proceduralDefects).toEqual(defects);
    expect(compiled.groundingWarnings).toEqual(["Date ungrounded"]);
  });

  it("emits planPatch in offline clarification and renders defects + patch pill in UI", async () => {
    const dateReply = buildOfflineClarification(basePlan, "I actually received it on 2026-06-03.");
    expect(dateReply.planPatch?.correctedServiceDateIso).toBe("2026-06-03");

    const docReply = buildOfflineClarification(basePlan, "I already have my income proof ready.");
    expect(docReply.planPatch?.resolvedDocumentIds).toEqual(["Income Proof"]);

    render(
      <EpistemicLedger
        claims={basePlan.claims}
        heading="Ledger"
        defects={auditNoticeValidity(sampleEntity, "You forfeit your appeal.")}
        groundingWarnings={["Check date"]}
      />,
    );
    expect(screen.getByText(/Procedural Audit & Grounding/i)).toBeInTheDocument();

    const onPatch = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(dateReply), { status: 200 })),
    );
    render(
      <ClarificationChatPanel
        plan={basePlan}
        onRecompileWithDocument={vi.fn()}
        onApplyPlanPatch={onPatch}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ask Grounded Clarification Assistant/i }));
    fireEvent.change(screen.getByLabelText(/Ask a question about your compiled plan/i), {
      target: { value: "I received it on 2026-06-03" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));

    await waitFor(() => expect(onPatch).toHaveBeenCalledOnce());
    expect(screen.getByText("Plan updated from clarification")).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
