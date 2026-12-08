import type { DeadlineSummary } from "@/domain/models/adhikar-types";

interface DeadlineCalculationInput {
  readonly noticeDateIso: string | null;
  readonly responseWindowDays: number | null;
  readonly businessDaysOnly: boolean;
  readonly holidayDatesIso: readonly string[];
  readonly referenceTodayIso: string;
}

const MS_PER_DAY = 86_400_000;

function parseUtcDate(dateIso: string): Date | null {
  const parsed = new Date(`${dateIso}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === dateIso ? parsed : null;
}

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

function advanceOneUtcDay(date: Date): Date {
  return new Date(date.getTime() + MS_PER_DAY);
}

function advanceToNextBusinessDay(startDate: Date, holidaySet: ReadonlySet<string>, holidaysApplied: Set<string>): Date {
  let cursor = startDate;
  while (isWeekend(cursor) || holidaySet.has(formatUtcDate(cursor))) {
    const iso = formatUtcDate(cursor);
    if (holidaySet.has(iso)) holidaysApplied.add(iso);
    cursor = advanceOneUtcDay(cursor);
  }
  return cursor;
}

function computeDeadlineDate(
  startDate: Date,
  windowDays: number,
  businessDaysOnly: boolean,
  holidaySet: ReadonlySet<string>,
): { readonly deadlineDate: Date; readonly holidaysApplied: readonly string[] } {
  const holidaysApplied = new Set<string>();
  let cursor = startDate;
  if (businessDaysOnly) {
    let remaining = windowDays;
    while (remaining > 0) {
      cursor = advanceOneUtcDay(cursor);
      const iso = formatUtcDate(cursor);
      if (holidaySet.has(iso)) holidaysApplied.add(iso);
      if (!isWeekend(cursor) && !holidaySet.has(iso)) remaining -= 1;
    }
  } else {
    cursor = new Date(startDate.getTime() + windowDays * MS_PER_DAY);
  }
  const rolledDate = advanceToNextBusinessDay(cursor, holidaySet, holidaysApplied);
  return { deadlineDate: rolledDate, holidaysApplied: [...holidaysApplied] };
}

function emptyDeadlineSummary(noticeDateIso: string | null, ruleApplied: string): DeadlineSummary {
  return {
    noticeDateIso, computedDeadlineIso: null, daysRemaining: null, isExpired: false, goodCauseEligible: false,
    holidaysApplied: [], ruleApplied, calculationTrace: [`Rule ${ruleApplied}: ${noticeDateIso ?? "missing notice date"}`],
  };
}

function hasValidWindow(
  input: DeadlineCalculationInput,
): input is DeadlineCalculationInput & { readonly noticeDateIso: string; readonly responseWindowDays: number } {
  return (
    input.noticeDateIso !== null &&
    Number.isInteger(input.responseWindowDays) &&
    (input.responseWindowDays as number) >= 0
  );
}

/** Computes holiday-adjusted statutory appeal deadlines and 30-day good-cause tolling eligibility. */
export function calculateStatutoryDeadline(input: DeadlineCalculationInput): DeadlineSummary {
  if (!hasValidWindow(input)) {
    return emptyDeadlineSummary(input.noticeDateIso, "INSUFFICIENT_DATE_OR_WINDOW");
  }

  const startDate = parseUtcDate(input.noticeDateIso);
  const todayDate = parseUtcDate(input.referenceTodayIso);
  if (!startDate || !todayDate) {
    return emptyDeadlineSummary(input.noticeDateIso, "INVALID_ISO_DATE_FORMAT");
  }

  const { deadlineDate, holidaysApplied } = computeDeadlineDate(
    startDate,
    input.responseWindowDays,
    input.businessDaysOnly,
    new Set(input.holidayDatesIso),
  );

  const computedDeadlineIso = formatUtcDate(deadlineDate);
  const daysRemaining = Math.ceil((deadlineDate.getTime() - todayDate.getTime()) / MS_PER_DAY);
  const isExpired = daysRemaining < 0;
  const calculationTrace = [
    `Notice/service date: ${input.noticeDateIso}`,
    `Window: ${input.responseWindowDays} ${input.businessDaysOnly ? "business" : "calendar"} day(s)`,
    ...(holidaysApplied.length > 0 ? [`Holidays excluded: ${holidaysApplied.join(", ")}`] : []),
    `Final cutoff: ${computedDeadlineIso} (${daysRemaining} day(s) remaining)`,
  ];
  return {
    noticeDateIso: input.noticeDateIso, computedDeadlineIso, daysRemaining, isExpired,
    goodCauseEligible: isExpired && daysRemaining >= -30, holidaysApplied,
    ruleApplied: input.businessDaysOnly ? "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD" : "CALENDAR_DAYS_WITH_WEEKEND_HOLIDAY_ROLL_FORWARD",
    calculationTrace,
  };
}
