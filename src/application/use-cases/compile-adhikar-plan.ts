import crypto from "node:crypto";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import { compileAppealPacket } from "@/domain/policies/appeal-packet-compiler";
import { calculateStatutoryDeadline } from "@/domain/policies/deadline-calculator";
import { solveEvidenceGaps } from "@/domain/policies/evidence-gap-solver";
import { auditNoticeValidity } from "@/domain/policies/notice-validity-auditor";
import { classifyUrgency } from "@/domain/policies/urgency-classifier";
import { groundExtractionToSource } from "@/domain/sanitization/ground-extraction";
import { sanitizeCitizenInput } from "@/domain/sanitization/input-sanitizer";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";
import type { NoticeExtractorPort } from "@/application/ports/notice-extractor-port";
import type { StatutoryVerifierPort } from "@/application/ports/statutory-verifier-port";

interface CompileAdhikarCommand {
  readonly citizenText: string;
  readonly locationContext?: string | undefined;
  readonly attachments: readonly AttachmentInput[];
  readonly referenceTodayIso?: string | undefined;
}

interface CompileAdhikarDeps {
  readonly extractor: NoticeExtractorPort;
  readonly verifier: StatutoryVerifierPort;
}

function resolveReferenceDates(
  noticeDateIso: string | null,
  overrideTodayIso?: string,
): { readonly referenceTodayIso: string; readonly targetYear: number } {
  const referenceTodayIso = overrideTodayIso ?? new Date().toISOString().slice(0, 10);
  const yearSource = noticeDateIso ?? referenceTodayIso;
  return { referenceTodayIso, targetYear: Number.parseInt(yearSource.slice(0, 4), 10) };
}

/** Orchestrates input sanitization, neural/fallback extraction, concurrent statutory verification, and symbolic packet compilation. */
export async function compileAdhikarPlanUseCase(
  command: CompileAdhikarCommand,
  deps: CompileAdhikarDeps,
): Promise<CompiledAdhikarPlan> {
  const sanitization = sanitizeCitizenInput(command.citizenText);
  const { entity, extractorMode } = await deps.extractor.extract({
    sanitizedText: sanitization.sanitizedText,
    attachments: command.attachments,
  });

  const { referenceTodayIso, targetYear } = resolveReferenceDates(
    entity.noticeDateIso,
    command.referenceTodayIso,
  );
  const verification = await deps.verifier.verify({
    category: entity.noticeCategory,
    citation: entity.statutoryCitation,
    locationContext: command.locationContext,
    targetYear,
  });

  const deadlineSummary = calculateStatutoryDeadline({
    noticeDateIso: entity.noticeDateIso, responseWindowDays: entity.responseWindowDays,
    businessDaysOnly: entity.businessDaysOnly, holidayDatesIso: verification.holidayDatesIso, referenceTodayIso,
  });
  return compileAppealPacket({
    planId: crypto.randomUUID(), generatedAtIso: new Date().toISOString(), extractorMode,
    entity, deadlineSummary,
    documentGap: solveEvidenceGaps(entity.noticeCategory, entity.submittedDocuments),
    urgency: classifyUrgency(entity, deadlineSummary),
    verifiedStatutes: verification.records, sanitization,
    proceduralDefects: auditNoticeValidity(entity, sanitization.sanitizedText),
    groundingWarnings: groundExtractionToSource(sanitization.sanitizedText, entity),
  });
}
