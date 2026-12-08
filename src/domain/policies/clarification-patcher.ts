import type {
  CompiledAdhikarPlan,
  DeadlineSummary,
  DocumentGapSummary,
  EpistemicClaim,
  PlanMutationPatch,
  UrgencyTier,
} from "@/domain/models/adhikar-types";
import { calculateStatutoryDeadline } from "@/domain/policies/deadline-calculator";

function resolveDocuments(gap: DocumentGapSummary, resolvedIds?: readonly string[]): DocumentGapSummary {
  if (!resolvedIds?.length) return gap;
  const normalized = resolvedIds.map((id) => id.toLowerCase());
  const newlyPresent: string[] = [];
  const stillMissing: string[] = [];

  for (const doc of gap.missingDocuments) {
    const lowerDoc = doc.toLowerCase();
    if (normalized.some((id) => lowerDoc.includes(id) || id.includes(lowerDoc))) {
      newlyPresent.push(doc);
    } else {
      stillMissing.push(doc);
    }
  }

  return {
    requiredDocuments: gap.requiredDocuments,
    verifiedPresent: [...gap.verifiedPresent, ...newlyPresent],
    missingDocuments: stillMissing,
  };
}

function deriveUrgency(current: UrgencyTier, deadline: DeadlineSummary): UrgencyTier {
  if (deadline.daysRemaining === null) return current;
  if (deadline.daysRemaining <= 3) return "CRITICAL";
  return deadline.daysRemaining <= 10 ? "HIGH" : current;
}

/** Applies a validated clarification patch to resolve documents, recalculate deadlines, and recompile the draft. */
export function applyClarificationPatch(
  plan: CompiledAdhikarPlan,
  patch: PlanMutationPatch,
  todayIso = new Date().toISOString().slice(0, 10),
): CompiledAdhikarPlan {
  const documentGap = resolveDocuments(plan.documentGap, patch.resolvedDocumentIds);
  const deadlineSummary = patch.correctedServiceDateIso
    ? calculateStatutoryDeadline({
        noticeDateIso: patch.correctedServiceDateIso,
        responseWindowDays: 10,
        businessDaysOnly: plan.deadlineSummary.ruleApplied.includes("BUSINESS"),
        holidayDatesIso: plan.deadlineSummary.holidaysApplied,
        referenceTodayIso: todayIso,
      })
    : plan.deadlineSummary;

  const urgency = patch.correctedServiceDateIso ? deriveUrgency(plan.urgency, deadlineSummary) : plan.urgency;
  const extraClaims: EpistemicClaim[] = (patch.additionalFacts ?? []).map((fact, idx) => ({
    id: `clarified-fact-${plan.claims.length + idx + 1}`,
    origin: "USER_REPORTED",
    statement: fact,
    citation: "CLARIFICATION_PATCH",
  }));

  const factBlock =
    patch.additionalFacts && patch.additionalFacts.length > 0
      ? `\n\nCLARIFIED FACTUAL BASIS:\n- ${patch.additionalFacts.join("\n- ")}`
      : "";

  return {
    ...plan,
    urgency,
    deadlineSummary,
    documentGap,
    claims: [...plan.claims, ...extraClaims],
    formalAppealDraft: `${plan.formalAppealDraft}${factBlock}`,
  };
}
