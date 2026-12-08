import type {
  CompiledAdhikarPlan,
  DeadlineSummary,
  DocumentGapSummary,
  EpistemicClaim,
  ExtractedNoticeEntity,
  ProceduralDefect,
  UrgencyTier,
  VerifiedStatuteRecord,
} from "@/domain/models/adhikar-types";
import { buildActionSteps } from "@/domain/policies/action-step-builder";
import type { SanitizedInputResult } from "@/domain/sanitization/input-sanitizer";

interface CompileAppealPacketInput {
  readonly planId: string;
  readonly generatedAtIso: string;
  readonly extractorMode: "GEMINI_LIVE" | "DETERMINISTIC_FALLBACK";
  readonly entity: ExtractedNoticeEntity;
  readonly deadlineSummary: DeadlineSummary;
  readonly documentGap: DocumentGapSummary;
  readonly urgency: UrgencyTier;
  readonly verifiedStatutes: readonly VerifiedStatuteRecord[];
  readonly sanitization: SanitizedInputResult;
  readonly proceduralDefects?: readonly ProceduralDefect[] | undefined;
  readonly groundingWarnings?: readonly string[] | undefined;
}

const SAFETY_DISCLAIMER =
  "Informational civic rights action compiler only. This output is not formal legal representation; review all dates, facts, and attachments before signing and submitting.";

function buildMissingAndSecurityClaims(input: CompileAppealPacketInput): EpistemicClaim[] {
  const claims: EpistemicClaim[] = input.documentGap.missingDocuments.map((doc, idx) => ({
    id: `missing-doc-${idx + 1}`,
    origin: "MISSING_REQUIRED",
    statement: `Missing required supporting record: ${doc}`,
    citation: input.entity.noticeCategory,
  }));

  if (input.sanitization.injectionFlagged) {
    claims.push({
      id: "security-neutralization",
      origin: "POLICY_INFERRED",
      statement: `Prompt-injection patterns neutralized (${input.sanitization.matchedPatterns.join(", ")}).`,
      citation: "INPUT_SANITIZER",
    });
  }
  return claims;
}

function buildClaims(input: CompileAppealPacketInput): readonly EpistemicClaim[] {
  const claims: EpistemicClaim[] = input.verifiedStatutes.map((statute, index) => ({
    id: `statute-${index + 1}`,
    origin: "VERIFIED_STATUTE_API",
    statement: `${statute.title}: ${statute.summary}`,
    citation: `${statute.source}:${statute.referenceId}`,
  }));

  claims.push({
    id: "extracted-authority",
    origin: "DOCUMENT_EXTRACTED",
    statement: `Issuing authority: ${input.entity.issuingAuthority}. Stated reason: ${input.entity.statedReason}`,
    citation: input.entity.statutoryCitation ?? "NOTICE_TEXT",
  });

  if (input.deadlineSummary.computedDeadlineIso) {
    claims.push({
      id: "computed-deadline",
      origin: "POLICY_INFERRED",
      statement: `Computed statutory deadline is ${input.deadlineSummary.computedDeadlineIso} (${input.deadlineSummary.ruleApplied}).`,
      citation: "DEADLINE_CALCULATOR",
    });
  }

  return [...claims, ...buildMissingAndSecurityClaims(input)];
}

function formatAuthorityLine(input: CompileAppealPacketInput): string {
  const statuteRefs = input.verifiedStatutes.map((s) => `${s.referenceId} (${s.title})`).join("; ");
  if (statuteRefs) return statuteRefs;
  if (input.entity.statutoryCitation) return `${input.entity.statutoryCitation} [VERIFY CITATION BEFORE FILING]`;
  return "Applicable Administrative Procedure";
}

function formatAppealLetter(input: CompileAppealPacketInput): string {
  const defects = input.proceduralDefects ?? [];
  const lines = [
    "ADMINISTRATIVE APPEAL & STAY-OF-ACTION REQUEST",
    `To: ${input.entity.issuingAuthority}`,
    `Notice Date: ${input.entity.noticeDateIso ?? "Unknown"} | Computed Deadline: ${input.deadlineSummary.computedDeadlineIso ?? "Pending"}`,
    `Category: ${input.entity.noticeCategory} | Urgency: ${input.urgency}`,
    `Referenced Authorities: ${formatAuthorityLine(input)}`,
    "",
    "Dear Appeals Officer,",
    `I formally appeal the adverse determination stated as: "${input.entity.statedReason}". I request an immediate administrative stay / aid-paid-pending continuation while this appeal is adjudicated.`,
  ];

  if (defects.length > 0) {
    lines.push(`GROUND 1 — PROCEDURAL DEFECTS DETECTED: ${defects.map((d) => `[${d.code}] ${d.summary}`).join(" ")}`);
  }

  if (input.deadlineSummary.goodCauseEligible) {
    lines.push(
      "GOOD-CAUSE EXCEPTION NOTICE: Although the initial window lapsed within the past 30 days, appellant respectfully invokes statutory good-cause tolling due to extenuating circumstances.",
    );
  }

  lines.push(
    input.documentGap.missingDocuments.length > 0
      ? `RESERVATION OF RECORD SUPPLEMENTATION: Appellant reserves the right to supplement the record with: ${input.documentGap.missingDocuments.join(", ")}.`
      : "SUPPORTING RECORD: Core evidentiary documents are attached.",
    "",
    "Respectfully submitted,",
    "[Appellant Signature & Date Required Before Filing]",
  );

  return lines.join("\n");
}

/** Compiles an auditable action plan, epistemic claim ledger, and formal appeal draft from verified domain inputs. */
export function compileAppealPacket(input: CompileAppealPacketInput): CompiledAdhikarPlan {
  return {
    planId: input.planId,
    generatedAtIso: input.generatedAtIso,
    urgency: input.urgency,
    extractorMode: input.extractorMode,
    deadlineSummary: input.deadlineSummary,
    documentGap: input.documentGap,
    claims: buildClaims(input),
    actions: buildActionSteps(input.entity, input.deadlineSummary, input.documentGap),
    formalAppealDraft: formatAppealLetter(input),
    safetyDisclaimer: SAFETY_DISCLAIMER,
    ...(input.proceduralDefects ? { proceduralDefects: input.proceduralDefects } : {}),
    ...(input.groundingWarnings ? { groundingWarnings: input.groundingWarnings } : {}),
  };
}
