import { describe, expect, it } from "vitest";
import { classifyUrgency } from "@/domain/policies/urgency-classifier";
import { compileAppealPacket } from "@/domain/policies/appeal-packet-compiler";
import type { DeadlineSummary, ExtractedNoticeEntity } from "@/domain/models/adhikar-types";

const baseEntity: ExtractedNoticeEntity = {
  noticeCategory: "BENEFIT_TERMINATION",
  issuingAuthority: "State Dept of Human Services",
  noticeDateIso: "2026-06-01",
  responseWindowDays: 10,
  businessDaysOnly: true,
  statutoryCitation: "7 C.F.R. 273.15",
  statedReason: "Missed recertification interview",
  submittedDocuments: ["Written termination notice"],
  vulnerableIndicators: [],
  confidenceScore: 0.9,
};

const baseDeadline: DeadlineSummary = {
  noticeDateIso: "2026-06-01",
  computedDeadlineIso: "2026-06-15",
  daysRemaining: 14,
  isExpired: false,
  goodCauseEligible: false,
  holidaysApplied: [],
  ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
};

describe("classifyUrgency", () => {
  it("classifies CRITICAL for good-cause expired, <= 3 days remaining, or acute vulnerability", () => {
    expect(
      classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 14, isExpired: true, goodCauseEligible: true }),
    ).toBe("CRITICAL");
    expect(
      classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 14, isExpired: true, goodCauseEligible: false }),
    ).toBe("MODERATE");
    expect(
      classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 14, isExpired: false, goodCauseEligible: true }),
    ).toBe("MODERATE");
    expect(classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 3 })).toBe("CRITICAL");
    expect(classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 4 })).toBe("HIGH");
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["Home oxygen dependent"] }, baseDeadline)).toBe("CRITICAL");
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["life support"] }, baseDeadline)).toBe("CRITICAL");
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["life-support"] }, baseDeadline)).toBe("CRITICAL");
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["lifesupport"] }, baseDeadline)).toBe("CRITICAL");
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["imminent  eviction"] }, baseDeadline)).toBe("CRITICAL");
  });

  it("classifies HIGH for non-acute vulnerability or <= 10 days remaining", () => {
    expect(classifyUrgency({ ...baseEntity, vulnerableIndicators: ["Minor children in home"] }, baseDeadline)).toBe("HIGH");
    expect(classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 10 })).toBe("HIGH");
    expect(classifyUrgency(baseEntity, { ...baseDeadline, daysRemaining: 11 })).toBe("MODERATE");
  });

  it("classifies MODERATE, LOW, and UNKNOWN appropriately", () => {
    expect(classifyUrgency(baseEntity, baseDeadline)).toBe("MODERATE");
    expect(
      classifyUrgency(
        { ...baseEntity, noticeCategory: "OTHER", confidenceScore: 0.5 },
        { ...baseDeadline, daysRemaining: null },
      ),
    ).toBe("LOW");
    expect(
      classifyUrgency(
        { ...baseEntity, noticeCategory: "OTHER", confidenceScore: 0.49 },
        { ...baseDeadline, daysRemaining: null },
      ),
    ).toBe("UNKNOWN");
  });
});

describe("compileAppealPacket", () => {
  it("compiles exact epistemic claims, actions, good-cause clause, and security neutralization alert", () => {
    const plan = compileAppealPacket({
      planId: "plan-1",
      generatedAtIso: "2026-06-10T00:00:00.000Z",
      extractorMode: "GEMINI_LIVE",
      entity: baseEntity,
      deadlineSummary: {
        ...baseDeadline,
        isExpired: true,
        goodCauseEligible: true,
        daysRemaining: -4,
      },
      documentGap: {
        requiredDocuments: ["A", "B", "C"],
        verifiedPresent: ["A"],
        missingDocuments: ["B", "C"],
      },
      urgency: "CRITICAL",
      verifiedStatutes: [
        {
          source: "FEDERAL_REGISTER",
          referenceId: "FR-123",
          title: "SNAP Fair Hearing Rule",
          summary: "Right to appeal within 90 days.",
          verifiedUrl: "https://www.federalregister.gov/d/FR-123",
        },
        {
          source: "NAGER_HOLIDAYS",
          referenceId: "US-2026",
          title: "US Holidays",
          summary: "Public holidays.",
          verifiedUrl: "https://date.nager.at/api/v3/PublicHolidays/2026/US",
        },
      ],
      sanitization: {
        sanitizedText: "clean",
        injectionFlagged: true,
        matchedPatterns: ["system-prompt-probe", "override-policy"],
      },
    });

    expect(plan.planId).toBe("plan-1");
    expect(plan.generatedAtIso).toBe("2026-06-10T00:00:00.000Z");
    expect(plan.urgency).toBe("CRITICAL");
    expect(plan.extractorMode).toBe("GEMINI_LIVE");
    expect(plan.safetyDisclaimer).toContain("Informational civic rights action compiler only.");
    expect(plan.claims).toEqual([
      {
        id: "statute-1",
        origin: "VERIFIED_STATUTE_API",
        statement: "SNAP Fair Hearing Rule: Right to appeal within 90 days.",
        citation: "FEDERAL_REGISTER:FR-123",
      },
      {
        id: "statute-2",
        origin: "VERIFIED_STATUTE_API",
        statement: "US Holidays: Public holidays.",
        citation: "NAGER_HOLIDAYS:US-2026",
      },
      {
        id: "extracted-authority",
        origin: "DOCUMENT_EXTRACTED",
        statement: "Issuing authority: State Dept of Human Services. Stated reason: Missed recertification interview",
        citation: "7 C.F.R. 273.15",
      },
      {
        id: "computed-deadline",
        origin: "POLICY_INFERRED",
        statement: "Computed statutory deadline is 2026-06-15 (BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD).",
        citation: "DEADLINE_CALCULATOR",
      },
      {
        id: "missing-doc-1",
        origin: "MISSING_REQUIRED",
        statement: "Missing required supporting record: B",
        citation: "BENEFIT_TERMINATION",
      },
      {
        id: "missing-doc-2",
        origin: "MISSING_REQUIRED",
        statement: "Missing required supporting record: C",
        citation: "BENEFIT_TERMINATION",
      },
      {
        id: "security-neutralization",
        origin: "POLICY_INFERRED",
        statement: "Prompt-injection patterns neutralized (system-prompt-probe, override-policy).",
        citation: "INPUT_SANITIZER",
      },
    ]);
    expect(plan.actions).toEqual([
      {
        stepNumber: 1,
        title: "File Late Appeal with Good-Cause Exception",
        instruction:
          "Send signed appeal letter to State Dept of Human Services requesting immediate stay of adverse action pending hearing.",
        deadlineIso: "2026-06-15",
        requiresHumanSignOff: true,
      },
      {
        stepNumber: 2,
        title: "Assemble Missing Evidentiary Records",
        instruction: "Gather and attach: B; C.",
        deadlineIso: "2026-06-15",
        requiresHumanSignOff: false,
      },
      {
        stepNumber: 3,
        title: "Obtain Submission Receipt & Case Tracking Number",
        instruction: "Retain timestamped fax, portal confirmation, or certified mail receipt for administrative record.",
        deadlineIso: "2026-06-15",
        requiresHumanSignOff: false,
      },
    ]);
    expect(plan.formalAppealDraft).toBe(
      [
        "ADMINISTRATIVE APPEAL & STAY-OF-ACTION REQUEST",
        "To: State Dept of Human Services",
        "Notice Date: 2026-06-01 | Computed Deadline: 2026-06-15",
        "Category: BENEFIT_TERMINATION | Urgency: CRITICAL",
        "Referenced Authorities: FR-123 (SNAP Fair Hearing Rule); US-2026 (US Holidays)",
        "",
        "Dear Appeals Officer,",
        'I formally appeal the adverse determination stated as: "Missed recertification interview". I request an immediate administrative stay / aid-paid-pending continuation while this appeal is adjudicated.',
        "GOOD-CAUSE EXCEPTION NOTICE: Although the initial window lapsed within the past 30 days, appellant respectfully invokes statutory good-cause tolling due to extenuating circumstances.",
        "RESERVATION OF RECORD SUPPLEMENTATION: Appellant reserves the right to supplement the record with: B, C.",
        "",
        "Respectfully submitted,",
        "[Appellant Signature & Date Required Before Filing]",
      ].join("\n"),
    );
  });

  it("handles no missing docs, no computed deadline, no verified statutes, and no injection", () => {
    const plan = compileAppealPacket({
      planId: "plan-2",
      generatedAtIso: "2026-06-10T00:00:00.000Z",
      extractorMode: "DETERMINISTIC_FALLBACK",
      entity: { ...baseEntity, noticeDateIso: null, statutoryCitation: null },
      deadlineSummary: {
        ...baseDeadline,
        noticeDateIso: null,
        computedDeadlineIso: null,
        daysRemaining: null,
      },
      documentGap: {
        requiredDocuments: ["A"],
        verifiedPresent: ["A"],
        missingDocuments: [],
      },
      urgency: "MODERATE",
      verifiedStatutes: [],
      sanitization: {
        sanitizedText: "clean",
        injectionFlagged: false,
        matchedPatterns: [],
      },
    });

    expect(plan.claims).toEqual([
      {
        id: "extracted-authority",
        origin: "DOCUMENT_EXTRACTED",
        statement: "Issuing authority: State Dept of Human Services. Stated reason: Missed recertification interview",
        citation: "NOTICE_TEXT",
      },
    ]);
    expect(plan.actions[0]?.title).toBe("Submit Written Administrative Appeal & Stay Request");
    expect(plan.actions[1]?.instruction).toBe(
      "All core statutory documents appear present; verify legibility before submission.",
    );
    expect(plan.formalAppealDraft).toBe(
      [
        "ADMINISTRATIVE APPEAL & STAY-OF-ACTION REQUEST",
        "To: State Dept of Human Services",
        "Notice Date: Unknown | Computed Deadline: Pending",
        "Category: BENEFIT_TERMINATION | Urgency: MODERATE",
        "Referenced Authorities: Applicable Administrative Procedure",
        "",
        "Dear Appeals Officer,",
        'I formally appeal the adverse determination stated as: "Missed recertification interview". I request an immediate administrative stay / aid-paid-pending continuation while this appeal is adjudicated.',
        "SUPPORTING RECORD: Core evidentiary documents are attached.",
        "",
        "Respectfully submitted,",
        "[Appellant Signature & Date Required Before Filing]",
      ].join("\n"),
    );
  });
});
