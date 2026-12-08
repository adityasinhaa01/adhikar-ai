import type { JSX } from "react";
import { CalendarClock, CalendarPlus } from "lucide-react";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import { buildStatutoryDeadlineIcs } from "@/features/action-compiler/ics-calendar-builder";

interface DeadlineCardProps {
  readonly plan: CompiledAdhikarPlan;
  readonly heading: string;
  readonly downloadLabel: string;
}

function downloadIcsFile(plan: CompiledAdhikarPlan): void {
  const icsContent = buildStatutoryDeadlineIcs(plan);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `statutory-deadline-${plan.deadlineSummary.computedDeadlineIso}.ics`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function DeadlineTraceDetails({ trace }: { readonly trace?: readonly string[] | undefined }) {
  if (!trace || trace.length === 0) return null;
  return (
    <details className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
      <summary className="cursor-pointer font-bold">View date calculation trace</summary>
      <ul className="mt-2 list-disc space-y-1 pl-4">{trace.map((step) => <li key={step}>{step}</li>)}</ul>
    </details>
  );
}

export function DeadlineCard({ plan, heading, downloadLabel }: DeadlineCardProps): JSX.Element {
  const deadline = plan.deadlineSummary;
  const tollingLabel = deadline.goodCauseEligible
    ? "Eligible (<= 30 days late)"
    : deadline.isExpired
      ? "Window Lapsed"
      : "Active Window";

  return (
    <section aria-labelledby="deadline-heading" className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-[var(--accent-warm)]" aria-hidden="true" />
          <h3 id="deadline-heading" className="text-[1.2rem] font-bold">{heading}</h3>
        </div>
        {deadline.computedDeadlineIso ? (
          <button
            type="button"
            onClick={() => downloadIcsFile(plan)}
            className="no-print inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-semibold hover:border-[var(--accent-terracotta)]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            {downloadLabel}
          </button>
        ) : null}
      </div>
      <dl className="grid grid-cols-2 gap-3 text-base">
        <div><dt className="text-sm text-[var(--text-muted)]">Notice Date</dt><dd className="font-mono-code font-semibold">{deadline.noticeDateIso ?? "Not detected"}</dd></div>
        <div><dt className="text-sm text-[var(--text-muted)]">Computed Deadline</dt><dd className="font-mono-code font-semibold text-[var(--accent-warm)]">{deadline.computedDeadlineIso ?? "Pending verification"}</dd></div>
        <div><dt className="text-sm text-[var(--text-muted)]">Days Remaining</dt><dd className="font-mono-code font-semibold">{deadline.daysRemaining === null ? "Unknown" : `${deadline.daysRemaining} days`}</dd></div>
        <div><dt className="text-sm text-[var(--text-muted)]">Good-Cause Tolling</dt><dd className="font-semibold">{tollingLabel}</dd></div>
      </dl>
      <p className="font-mono-code text-[var(--text-muted)]">Rule: {deadline.ruleApplied}</p>
      {deadline.holidaysApplied.length > 0 ? <p className="font-mono-code text-[var(--text-muted)]">Public holidays excluded: {deadline.holidaysApplied.join(", ")}</p> : null}
      <DeadlineTraceDetails trace={deadline.calculationTrace} />
    </section>
  );
}
