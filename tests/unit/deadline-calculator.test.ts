import { describe, expect, it } from "vitest";
import { calculateStatutoryDeadline } from "@/domain/policies/deadline-calculator";

describe("calculateStatutoryDeadline", () => {
  it("returns insufficient summary when noticeDateIso or responseWindowDays is null or negative/non-integer", () => {
    expect(
      calculateStatutoryDeadline({
        noticeDateIso: null,
        responseWindowDays: 10,
        businessDaysOnly: true,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }),
    ).toEqual({
      noticeDateIso: null,
      computedDeadlineIso: null,
      daysRemaining: null,
      isExpired: false,
      goodCauseEligible: false,
      holidaysApplied: [],
      ruleApplied: "INSUFFICIENT_DATE_OR_WINDOW",
      calculationTrace: ["Rule INSUFFICIENT_DATE_OR_WINDOW: missing notice date"],
    });

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01",
        responseWindowDays: null,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).calculationTrace,
    ).toEqual(["Rule INSUFFICIENT_DATE_OR_WINDOW: 2026-06-01"]);

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01",
        responseWindowDays: null,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INSUFFICIENT_DATE_OR_WINDOW");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01",
        responseWindowDays: -1,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INSUFFICIENT_DATE_OR_WINDOW");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01",
        responseWindowDays: 1.5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INSUFFICIENT_DATE_OR_WINDOW");
  });

  it("rejects malformed or non-existent calendar ISO dates", () => {
    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-02-30",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-99-99",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "x2026-06-01",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01x",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "06/01/2026",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "2026-06-01",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");

    expect(
      calculateStatutoryDeadline({
        noticeDateIso: "2026-06-01",
        responseWindowDays: 5,
        businessDaysOnly: false,
        holidayDatesIso: [],
        referenceTodayIso: "not-a-date",
      }).ruleApplied,
    ).toBe("INVALID_ISO_DATE_FORMAT");
  });

  it("calculates business-day deadline skipping weekends and public holidays", () => {
    // 2026-06-15 is Monday; 2026-06-19 is Juneteenth (Friday holiday); 2026-06-20/21 is weekend
    // 5 business days from 2026-06-15: Tue 16 (1), Wed 17 (2), Thu 18 (3), Fri 19 (holiday), Sat 20, Sun 21, Mon 22 (4), Tue 23 (5)
    const result = calculateStatutoryDeadline({
      noticeDateIso: "2026-06-15",
      responseWindowDays: 5,
      businessDaysOnly: true,
      holidayDatesIso: ["2026-06-19"],
      referenceTodayIso: "2026-06-15",
    });
    expect(result.calculationTrace).toEqual([
      "Notice/service date: 2026-06-15",
      "Window: 5 business day(s)",
      "Holidays excluded: 2026-06-19",
      "Final cutoff: 2026-06-23 (8 day(s) remaining)",
    ]);

    const calNoHoliday = calculateStatutoryDeadline({
      noticeDateIso: "2026-06-01",
      responseWindowDays: 3,
      businessDaysOnly: false,
      holidayDatesIso: [],
      referenceTodayIso: "2026-06-01",
    });
    expect(calNoHoliday.calculationTrace).toEqual([
      "Notice/service date: 2026-06-01",
      "Window: 3 calendar day(s)",
      "Final cutoff: 2026-06-04 (3 day(s) remaining)",
    ]);

    const result2 = calculateStatutoryDeadline({
      noticeDateIso: "2026-06-15",
      responseWindowDays: 5,
      businessDaysOnly: true,
      holidayDatesIso: ["2026-06-19"],
      referenceTodayIso: "2026-06-16",
    });

    expect(result2).toEqual({
      noticeDateIso: "2026-06-15",
      computedDeadlineIso: "2026-06-23",
      daysRemaining: 7,
      isExpired: false,
      goodCauseEligible: false,
      holidaysApplied: ["2026-06-19"],
      ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
      calculationTrace: [
        "Notice/service date: 2026-06-15",
        "Window: 5 business day(s)",
        "Holidays excluded: 2026-06-19",
        "Final cutoff: 2026-06-23 (7 day(s) remaining)",
      ],
    });
  });

  it("rolls calendar-day deadlines forward when landing on a weekend or holiday", () => {
    // 2026-07-01 + 2 calendar days = 2026-07-03 (Friday observed Independence Day holiday), Sat 4, Sun 5 -> rolls to Mon 2026-07-06
    const result = calculateStatutoryDeadline({
      noticeDateIso: "2026-07-01",
      responseWindowDays: 2,
      businessDaysOnly: false,
      holidayDatesIso: ["2026-07-03"],
      referenceTodayIso: "2026-07-06",
    });

    expect(result).toEqual({
      noticeDateIso: "2026-07-01",
      computedDeadlineIso: "2026-07-06",
      daysRemaining: 0,
      isExpired: false,
      goodCauseEligible: false,
      holidaysApplied: ["2026-07-03"],
      ruleApplied: "CALENDAR_DAYS_WITH_WEEKEND_HOLIDAY_ROLL_FORWARD",
      calculationTrace: [
        "Notice/service date: 2026-07-01",
        "Window: 2 calendar day(s)",
        "Holidays excluded: 2026-07-03",
        "Final cutoff: 2026-07-06 (0 day(s) remaining)",
      ],
    });
  });

  it("handles 0-day window on a Sunday rolling forward to Monday", () => {
    // 2026-06-07 is Sunday -> Monday 2026-06-08
    const result = calculateStatutoryDeadline({
      noticeDateIso: "2026-06-07",
      responseWindowDays: 0,
      businessDaysOnly: false,
      holidayDatesIso: [],
      referenceTodayIso: "2026-06-08",
    });
    expect(result.computedDeadlineIso).toBe("2026-06-08");
    expect(result.daysRemaining).toBe(0);
    expect(result.isExpired).toBe(false);
  });

  it("flags expired deadlines within 30 days as good-cause eligible and beyond 30 days as ineligible", () => {
    const within30 = calculateStatutoryDeadline({
      noticeDateIso: "2026-05-01",
      responseWindowDays: 5,
      businessDaysOnly: false,
      holidayDatesIso: [],
      referenceTodayIso: "2026-06-05",
    });
    expect(within30.computedDeadlineIso).toBe("2026-05-06");
    expect(within30.daysRemaining).toBe(-30);
    expect(within30.isExpired).toBe(true);
    expect(within30.goodCauseEligible).toBe(true);

    const beyond30 = calculateStatutoryDeadline({
      noticeDateIso: "2026-05-01",
      responseWindowDays: 5,
      businessDaysOnly: false,
      holidayDatesIso: [],
      referenceTodayIso: "2026-06-06",
    });
    expect(beyond30.daysRemaining).toBe(-31);
    expect(beyond30.isExpired).toBe(true);
    expect(beyond30.goodCauseEligible).toBe(false);
  });

  it("formats multiple excluded holidays as a comma-separated list in calculationTrace", () => {
    const result = calculateStatutoryDeadline({
      noticeDateIso: "2026-07-01",
      responseWindowDays: 2,
      businessDaysOnly: true,
      holidayDatesIso: ["2026-07-03", "2026-07-06"],
      referenceTodayIso: "2026-07-01",
    });
    expect(result.computedDeadlineIso).toBe("2026-07-07");
    expect(result.calculationTrace).toContain("Holidays excluded: 2026-07-03, 2026-07-06");
  });
});
