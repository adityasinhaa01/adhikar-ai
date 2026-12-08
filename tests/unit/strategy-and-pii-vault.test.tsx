import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import {
  getResponseStrategyOptions,
  switchResponsePosture,
} from "@/domain/policies/response-strategy-matrix";
import {
  rehydrateClientPii,
  tokenizeClientPii,
} from "@/domain/sanitization/client-pii-vault";
import { ActionPlanView } from "@/features/action-compiler/ActionPlanView";

const basePlan: CompiledAdhikarPlan = {
  planId: "plan-strat-1",
  generatedAtIso: "2026-06-05T00:00:00.000Z",
  urgency: "CRITICAL",
  extractorMode: "DETERMINISTIC_FALLBACK",
  deadlineSummary: {
    noticeDateIso: "2026-06-01",
    computedDeadlineIso: "2026-06-15",
    daysRemaining: 2,
    isExpired: false,
    goodCauseEligible: true,
    holidaysApplied: [],
    ruleApplied: "BUSINESS_DAYS",
  },
  documentGap: {
    requiredDocuments: ["Photo ID"],
    verifiedPresent: ["Photo ID"],
    missingDocuments: [],
  },
  claims: [{ id: "c1", origin: "DOCUMENT_EXTRACTED", statement: "State DHS", citation: "7 C.F.R. § 273.15" }],
  actions: [{ stepNumber: 1, title: "Submit Appeal", instruction: "Send letter.", deadlineIso: "2026-06-15", requiresHumanSignOff: true }],
  formalAppealDraft: "Dear Officer, please contact [[PII_EMAIL_1]] or [[PII_ID_1]].",
  safetyDisclaimer: "Informational only.",
};

describe("response-strategy-matrix", () => {
  it("returns all 3 posture options tailored to urgency and good-cause eligibility", () => {
    const criticalOpts = getResponseStrategyOptions(basePlan);
    expect(criticalOpts.map((o) => o.posture)).toEqual(["contest", "comply_under_protest", "request_extension"]);
    expect(criticalOpts[0]?.title).toBe("Full Statutory Appeal");
    expect(criticalOpts[0]?.riskTradeoff).toContain("merits challenges");
    expect(criticalOpts[0]?.statutoryRationale).toContain("Immediate stay protection");
    expect(criticalOpts[1]?.title).toBe("Comply Under Protest");
    expect(criticalOpts[1]?.riskTradeoff).toContain("refund/reversal");
    expect(criticalOpts[1]?.statutoryRationale).toContain("Without Prejudice");
    expect(criticalOpts[2]?.title).toBe("Request Extension");
    expect(criticalOpts[2]?.riskTradeoff).toContain("Buys time");
    expect(criticalOpts[2]?.statutoryRationale).toContain("Good-cause tolling window");

    const moderateOpts = getResponseStrategyOptions({
      ...basePlan,
      urgency: "MODERATE",
      deadlineSummary: { ...basePlan.deadlineSummary, goodCauseEligible: false },
    });
    expect(moderateOpts[0]?.statutoryRationale).toContain("Standard administrative hearing");
    expect(moderateOpts[2]?.statutoryRationale).toContain("excusable delay");
  });

  it("switches postures cleanly and replaces prior posture prefix", () => {
    const protest = switchResponsePosture(basePlan, "comply_under_protest");
    expect(protest.responsePosture).toBe("comply_under_protest");
    expect(protest.formalAppealDraft).toContain("WITHOUT PREJUDICE");

    const extension = switchResponsePosture(protest, "request_extension");
    expect(extension.responsePosture).toBe("request_extension");
    expect(extension.formalAppealDraft.startsWith("[POSTURE: FORMAL STATUTORY EXTENSION")).toBe(true);
    expect(extension.formalAppealDraft).not.toContain("WITHOUT PREJUDICE");
    expect(extension.formalAppealDraft).not.toContain("Stryker");

    const midBracket = switchResponsePosture({ ...basePlan, formalAppealDraft: "Body\n[POSTURE: KEEP]\n\nEnd" }, "contest");
    expect(midBracket.formalAppealDraft).toContain("Body\n[POSTURE: KEEP]\n\nEnd");

    const contest = switchResponsePosture(extension, "contest");
    expect(contest.responsePosture).toBe("contest");
    expect(contest.formalAppealDraft).toContain("FULL STATUTORY CONTEST");
  });
});

describe("client-pii-vault", () => {
  it("tokenizes SSNs, 12-digit national IDs, phones, and emails and rehydrates them locally", () => {
    const raw =
      "SSN 123-45-6789, UID 1234 5678 9012, UID2 987654321012, tel1 (555) 234-5678, tel2 +12-555-234-5678, tel3 555 234 5678, email citizen@example.org.";
    const { sanitizedText, vault } = tokenizeClientPii(raw);

    expect(sanitizedText).not.toContain("123-45-6789");
    expect(sanitizedText).not.toContain("1234 5678 9012");
    expect(sanitizedText).not.toContain("987654321012");
    expect(sanitizedText).not.toContain("555");
    expect(sanitizedText).not.toContain("+12-");
    expect(vault["[[PII_PHONE_2]]"]).toBe("+12-555-234-5678");
    expect(sanitizedText).not.toContain("citizen@example.org");
    expect(Object.keys(vault)).toEqual([
      "[[PII_ID_1]]",
      "[[PII_ID_2]]",
      "[[PII_ID_3]]",
      "[[PII_PHONE_1]]",
      "[[PII_PHONE_2]]",
      "[[PII_PHONE_3]]",
      "[[PII_EMAIL_1]]",
    ]);

    expect(rehydrateClientPii(sanitizedText, vault)).toBe(raw);
    expect(tokenizeClientPii("Plain abcd 5678 9012 +ab 5-234-5678 123X55-234-5678.").vault).toEqual({});
    expect(tokenizeClientPii("Call +1 555-234-5678 not +1X555-234-5678").vault).toEqual({
      "[[PII_PHONE_1]]": "+1 555-234-5678",
      "[[PII_PHONE_2]]": "555-234-5678",
    });
  });
});

describe("PostureSelectorBar & PII Shield export rehydration UI", () => {
  it("displays Zero-Knowledge PII Shield badge, switches posture, and rehydrates export modal", () => {
    const onSelectPosture = vi.fn();
    const piiVault = { "[[PII_EMAIL_1]]": "citizen@example.org", "[[PII_ID_1]]": "123-45-6789" };

    render(
      <ActionPlanView
        plan={basePlan}
        cached={false}
        piiVault={piiVault}
        locationContext=""
        onRecompileWithDocument={vi.fn()}
        onSelectPosture={onSelectPosture}
      />,
    );

    expect(screen.getByText("Zero-Knowledge PII Shield Active (2)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Comply Under Protest/i }));
    expect(onSelectPosture).toHaveBeenCalledWith("comply_under_protest");

    fireEvent.click(screen.getByRole("button", { name: /Review & Export Appeal/i }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("citizen@example.org");
    expect(dialog).toHaveTextContent("123-45-6789");
  });
});
