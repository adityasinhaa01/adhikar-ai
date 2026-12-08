import { describe, expect, it } from "vitest";
import { buildActionSteps } from "@/domain/policies/action-step-builder";
import type { DeadlineSummary, DocumentGapSummary, ExtractedNoticeEntity } from "@/domain/models/adhikar-types";
import { VerifierCircuitBreaker } from "@/infrastructure/verifiers/circuit-breaker";

const baseEntity: ExtractedNoticeEntity = {
  noticeCategory: "BENEFIT_TERMINATION",
  issuingAuthority: "State Benefits Agency",
  noticeDateIso: "2026-06-01",
  responseWindowDays: 10,
  businessDaysOnly: true,
  statutoryCitation: "7 C.F.R. § 273.15",
  statedReason: "Income verification missing",
  submittedDocuments: ["Photo ID"],
  vulnerableIndicators: [],
  confidenceScore: 0.95,
};

const activeDeadline: DeadlineSummary = {
  noticeDateIso: "2026-06-01",
  computedDeadlineIso: "2026-06-15",
  daysRemaining: 5,
  isExpired: false,
  goodCauseEligible: false,
  holidaysApplied: [],
  ruleApplied: "BUSINESS_DAYS",
};

describe("VerifierCircuitBreaker isolated unit tests", () => {
  it("trips to OPEN on threshold failures, moves to HALF_OPEN after cooldown, and re-trips or recovers", async () => {
    let now = 10_000;
    const breaker = new VerifierCircuitBreaker(2, 5_000, () => now);
    expect(breaker.getState()).toBe("CLOSED");

    await expect(breaker.execute(async () => { throw new Error("err-1"); })).rejects.toThrow("err-1");
    await expect(breaker.execute(async () => { throw new Error("err-2"); })).rejects.toThrow("err-2");
    expect(breaker.getState()).toBe("OPEN");

    await expect(breaker.execute(async () => "blocked")).rejects.toThrow("OPEN");

    now += 5_000;
    expect(breaker.getState()).toBe("HALF_OPEN");
    await expect(breaker.execute(async () => { throw new Error("half-open-fail"); })).rejects.toThrow("half-open-fail");
    expect(breaker.getState()).toBe("OPEN");

    now += 5_000;
    expect(breaker.getState()).toBe("HALF_OPEN");
    await expect(breaker.execute(async () => "ok")).resolves.toBe("ok");
    expect(breaker.getState()).toBe("CLOSED");
  });
});

describe("buildActionSteps isolated unit tests", () => {
  it("builds standard appeal step and lists missing documents when gaps exist", () => {
    const gap: DocumentGapSummary = {
      requiredDocuments: ["Photo ID", "Paystub"],
      verifiedPresent: ["Photo ID"],
      missingDocuments: ["Paystub"],
    };
    const steps = buildActionSteps(baseEntity, activeDeadline, gap);
    expect(steps).toHaveLength(3);
    expect(steps[0]?.title).toBe("Submit Written Administrative Appeal & Stay Request");
    expect(steps[0]?.requiresHumanSignOff).toBe(true);
    expect(steps[1]?.instruction).toContain("Gather and attach: Paystub.");
  });

  it("builds good-cause late appeal step and complete-record instruction when no docs are missing", () => {
    const goodCauseDeadline: DeadlineSummary = { ...activeDeadline, isExpired: true, goodCauseEligible: true, daysRemaining: -4 };
    const completeGap: DocumentGapSummary = {
      requiredDocuments: ["Photo ID"],
      verifiedPresent: ["Photo ID"],
      missingDocuments: [],
    };
    const steps = buildActionSteps(baseEntity, goodCauseDeadline, completeGap);
    expect(steps[0]?.title).toBe("File Late Appeal with Good-Cause Exception");
    expect(steps[1]?.instruction).toContain("All core statutory documents appear present");
  });
});
