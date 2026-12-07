import type {
  CompiledActionStep,
  DeadlineSummary,
  DocumentGapSummary,
  ExtractedNoticeEntity,
} from "@/domain/models/adhikar-types";

/** Builds the ordered sequence of citizen-actionable steps with human sign-off requirements. */
export function buildActionSteps(
  entity: ExtractedNoticeEntity,
  deadline: DeadlineSummary,
  gap: DocumentGapSummary,
): readonly CompiledActionStep[] {
  return [
    {
      stepNumber: 1,
      title: deadline.goodCauseEligible
        ? "File Late Appeal with Good-Cause Exception"
        : "Submit Written Administrative Appeal & Stay Request",
      instruction: `Send signed appeal letter to ${entity.issuingAuthority} requesting immediate stay of adverse action pending hearing.`,
      deadlineIso: deadline.computedDeadlineIso,
      requiresHumanSignOff: true,
    },
    {
      stepNumber: 2,
      title: "Assemble Missing Evidentiary Records",
      instruction:
        gap.missingDocuments.length > 0
          ? `Gather and attach: ${gap.missingDocuments.join("; ")}.`
          : "All core statutory documents appear present; verify legibility before submission.",
      deadlineIso: deadline.computedDeadlineIso,
      requiresHumanSignOff: false,
    },
    {
      stepNumber: 3,
      title: "Obtain Submission Receipt & Case Tracking Number",
      instruction: "Retain timestamped fax, portal confirmation, or certified mail receipt for administrative record.",
      deadlineIso: deadline.computedDeadlineIso,
      requiresHumanSignOff: false,
    },
  ];
}
