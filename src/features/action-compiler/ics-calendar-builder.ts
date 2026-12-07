import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";

function toIcsDate(dateIso: string): string {
  return dateIso.replace(/-/g, "");
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function extractAuthorityAndCitation(plan: CompiledAdhikarPlan): {
  readonly authority: string;
  readonly citation: string;
} {
  const docClaim = plan.claims.find((c) => c.origin === "DOCUMENT_EXTRACTED");
  const statuteClaim = plan.claims.find((c) => c.origin === "VERIFIED_STATUTE_API");
  return {
    authority: docClaim?.statement ?? "Issuing Administrative Agency",
    citation: statuteClaim?.citation ?? docClaim?.citation ?? "STATUTORY_APPEAL",
  };
}

export function buildStatutoryDeadlineIcs(plan: CompiledAdhikarPlan): string {
  const deadlineIso = plan.deadlineSummary.computedDeadlineIso;
  if (!deadlineIso) {
    throw new Error("Cannot generate calendar event without a computed deadline.");
  }

  const dtStart = toIcsDate(deadlineIso);
  const dtStamp = plan.generatedAtIso.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const { authority, citation } = extractAuthorityAndCitation(plan);
  const summary = escapeIcsText(`AdhikarAI Statutory Deadline (${plan.urgency})`);
  const description = escapeIcsText(
    `Action required: ${plan.actions[0]?.title ?? "Submit Administrative Appeal"}. Authority: ${authority}. Reference: ${citation}.`,
  );

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AdhikarAI//Statutory Deadline Compiler//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:adhikar-${plan.planId}@adhikar-ai.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:48-hour statutory appeal deadline reminder",
    "TRIGGER:-PT48H",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:24-hour statutory appeal deadline reminder",
    "TRIGGER:-PT24H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
