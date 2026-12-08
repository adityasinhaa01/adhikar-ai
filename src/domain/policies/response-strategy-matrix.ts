import type {
  CompiledAdhikarPlan,
  ResponsePosture,
  ResponseStrategyOption,
} from "@/domain/models/adhikar-types";

const POSTURE_BANNER: Record<ResponsePosture, string> = {
  contest: "[POSTURE: FULL STATUTORY CONTEST & ADMINISTRATIVE STAY REQUEST]",
  comply_under_protest: "[POSTURE: CONDITIONAL COMPLIANCE UNDER PROTEST & RESERVATION OF RIGHTS (WITHOUT PREJUDICE)]",
  request_extension: "[POSTURE: FORMAL STATUTORY EXTENSION & GOOD-CAUSE TOLLING PETITION]",
};

const POSTURE_PREFIX_REGEX = /^\[POSTURE:[^\]]+\]\n\n/;

/** Returns the 3 strategic response posture options with risk tradeoffs and statutory rationale. */
export function getResponseStrategyOptions(plan: CompiledAdhikarPlan): readonly ResponseStrategyOption[] {
  const urgentNote =
    plan.urgency === "CRITICAL"
      ? "Immediate stay protection is prioritized."
      : "Standard administrative hearing timeline applies.";
  const extensionNote = plan.deadlineSummary.goodCauseEligible
    ? "Good-cause tolling window (<= 30 days) is available."
    : "Requires showing excusable delay or pending record acquisition.";

  return [
    {
      posture: "contest",
      title: "Full Statutory Appeal",
      riskTradeoff: "Preserves all merits challenges; requires timely hearing participation.",
      statutoryRationale: `Invokes full administrative review and stay of adverse action. ${urgentNote}`,
    },
    {
      posture: "comply_under_protest",
      title: "Comply Under Protest",
      riskTradeoff: "Avoids immediate cutoff/penalties while preserving refund/reversal rights.",
      statutoryRationale: "Tenders conditional compliance Without Prejudice and reserves all statutory claims.",
    },
    {
      posture: "request_extension",
      title: "Request Extension",
      riskTradeoff: "Buys time to gather missing records; agency discretion may apply.",
      statutoryRationale: extensionNote,
    },
  ];
}

/** Recompiles the plan's formal appeal draft with the selected response posture framing. */
export function switchResponsePosture(
  plan: CompiledAdhikarPlan,
  posture: ResponsePosture,
): CompiledAdhikarPlan {
  const cleanDraft = plan.formalAppealDraft.replace(POSTURE_PREFIX_REGEX, "");
  return {
    ...plan,
    responsePosture: posture,
    formalAppealDraft: `${POSTURE_BANNER[posture]}\n\n${cleanDraft}`,
  };
}
