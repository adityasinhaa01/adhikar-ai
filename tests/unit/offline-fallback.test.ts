import { describe, expect, it } from "vitest";
import { extractNoticeDeterministically } from "@/domain/policies/offline-fallback-extractor";

describe("extractNoticeDeterministically", () => {
  it("extracts benefit termination, authority, date, business days, citation, and submitted docs", () => {
    const text =
      "From: County SNAP Office. Notice dated 2026-06-01 under 7 CFR 273.15. Respond within 10 business days. Attached notice letter and photo id; missing paystub.";
    const entity = extractNoticeDeterministically(text);

    expect(entity.noticeCategory).toBe("BENEFIT_TERMINATION");
    expect(entity.issuingAuthority).toBe("County SNAP Office");
    expect(entity.noticeDateIso).toBe("2026-06-01");
    expect(entity.responseWindowDays).toBe(10);
    expect(entity.businessDaysOnly).toBe(true);
    expect(entity.statutoryCitation).toBe("7 CFR 273.15");
    expect(entity.submittedDocuments).toEqual([
      "Written official notice letter",
      "Government-issued photo identification",
    ]);
    expect(entity.confidenceScore).toBe(0.78);
    expect(entity.statedReason.length).toBeLessThanOrEqual(140);
  });

  it("extracts utility shutoff with acute vulnerabilities and working days", () => {
    const text =
      "48-hour electric shutoff notice. Household member uses home oxygen and elderly parent lives here. Appeal in 5 working days. Income proof and lease attached.";
    const entity = extractNoticeDeterministically(text);

    expect(entity.noticeCategory).toBe("WAGE_OR_UTILITY");
    expect(entity.responseWindowDays).toBe(5);
    expect(entity.businessDaysOnly).toBe(true);
    expect(entity.vulnerableIndicators).toEqual([
      "Home oxygen / life-support medical equipment",
      "Acute utility shutoff risk",
      "Minor children or elderly dependent in household",
    ]);
    expect(entity.submittedDocuments).toEqual([
      "Written official notice letter",
      "Recent household income proof",
      "Signed lease agreement",
    ]);
  });

  it("handles singular day, calendar days, multi-space patterns, U.S.C. citations, and 140-char truncation", () => {
    const longFoodStamps =
      "Authority - State Agency. Food  stamps action under 42 U.S.C. 1396. Respond in 1  calendar day. Missing   all income proof. " +
      "Extra padding text to exceed one hundred forty characters cleanly.";
    const res1 = extractNoticeDeterministically(longFoodStamps);
    expect(res1.noticeCategory).toBe("BENEFIT_TERMINATION");
    expect(res1.issuingAuthority).toBe("State Agency");
    expect(res1.statutoryCitation).toBe("42 U.S.C. 1396");
    expect(res1.responseWindowDays).toBe(1);
    expect(res1.businessDaysOnly).toBe(false);
    expect(res1.submittedDocuments).toEqual([]);
    expect(res1.statedReason).toBe(longFoodStamps.slice(0, 140));

    const res2 = extractNoticeDeterministically("Imminent  eviction cure  or  quit 48hour lifesupport 10days");
    expect(res2.noticeCategory).toBe("EVICTION_OR_HOUSING");
    expect(res2.responseWindowDays).toBeNull();
    expect(res2.vulnerableIndicators).toEqual([
      "Home oxygen / life-support medical equipment",
      "Acute utility shutoff risk",
      "Imminent eviction risk",
    ]);

    const res3 = extractNoticeDeterministically(
      "From:   Metro Agency  . Benefit notice 20  C.F.R.  404.909. 12  business  day. Attached income  proof and photo  id.",
    );
    expect(res3.noticeCategory).toBe("BENEFIT_TERMINATION");
    expect(res3.issuingAuthority).toBe("Metro Agency");
    expect(res3.statutoryCitation).toBe("20  C.F.R.  404.909");
    expect(res3.responseWindowDays).toBe(12);
    expect(res3.businessDaysOnly).toBe(true);
    expect(res3.submittedDocuments).toEqual([
      "Written official notice letter",
      "Recent household income proof",
      "Government-issued photo identification",
    ]);

    expect(extractNoticeDeterministically("42  USC  1396").statutoryCitation).toBe("42  USC  1396");
    expect(extractNoticeDeterministically("1  C.F.R  2").statutoryCitation).toBe("1  C.F.R  2");
    expect(extractNoticeDeterministically("From:Agency").issuingAuthority).toBe("Agency");
    expect(extractNoticeDeterministically("10 days").responseWindowDays).toBe(10);
    expect(extractNoticeDeterministically("foodstamps").noticeCategory).toBe("OTHER");
    expect(extractNoticeDeterministically("foodxstamps").noticeCategory).toBe("OTHER");
    expect(extractNoticeDeterministically("cure  or  quit").noticeCategory).toBe("EVICTION_OR_HOUSING");
    expect(extractNoticeDeterministically("curexoryquit").noticeCategory).toBe("OTHER");
    expect(extractNoticeDeterministically("lifexsupport").vulnerableIndicators).toEqual([]);
    expect(extractNoticeDeterministically("48xhour").vulnerableIndicators).toEqual([]);
  });

  it("detects disability and OTHER fallback defaults", () => {
    expect(extractNoticeDeterministically("SSDI disability denial").noticeCategory).toBe("DISABILITY_DENIAL");
    expect(extractNoticeDeterministically("From: A").issuingAuthority).toBe("Issuing Administrative Agency");

    const unknown = extractNoticeDeterministically("");
    expect(unknown.noticeCategory).toBe("OTHER");
    expect(unknown.issuingAuthority).toBe("Issuing Administrative Agency");
    expect(unknown.noticeDateIso).toBeNull();
    expect(unknown.responseWindowDays).toBeNull();
    expect(unknown.businessDaysOnly).toBe(false);
    expect(unknown.statutoryCitation).toBeNull();
    expect(unknown.statedReason).toBe("Adverse administrative action");
    expect(unknown.confidenceScore).toBe(0.45);
  });
});
