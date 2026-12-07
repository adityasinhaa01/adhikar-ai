/** Supported statutory notice categories for symbolic policy routing. */
export type NoticeCategory =
  | "BENEFIT_TERMINATION"
  | "EVICTION_OR_HOUSING"
  | "DISABILITY_DENIAL"
  | "WAGE_OR_UTILITY"
  | "OTHER";

/** Action urgency classification derived from deadline proximity and vulnerability signals. */
export type UrgencyTier = "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | "UNKNOWN";

/** Provenance source tag attached to every epistemic claim in a compiled plan. */
export type EvidenceOrigin =
  | "VERIFIED_STATUTE_API"
  | "DOCUMENT_EXTRACTED"
  | "USER_REPORTED"
  | "POLICY_INFERRED"
  | "MISSING_REQUIRED";

/** Structured notice metadata extracted by Gemini or deterministic fallback rules. */
export interface ExtractedNoticeEntity {
  readonly noticeCategory: NoticeCategory;
  readonly issuingAuthority: string;
  readonly noticeDateIso: string | null;
  readonly responseWindowDays: number | null;
  readonly businessDaysOnly: boolean;
  readonly statutoryCitation: string | null;
  readonly statedReason: string;
  readonly submittedDocuments: readonly string[];
  readonly vulnerableIndicators: readonly string[];
  readonly confidenceScore: number;
}

/** Public statutory, holiday, or geographic record verified via external APIs. */
export interface VerifiedStatuteRecord {
  readonly source: "FEDERAL_REGISTER" | "NAGER_HOLIDAYS" | "CENSUS_GEO";
  readonly referenceId: string;
  readonly title: string;
  readonly summary: string;
  readonly verifiedUrl: string;
}

/** Auditable claim linking a compiled assertion to its provenance origin and citation. */
export interface EpistemicClaim {
  readonly id: string;
  readonly origin: EvidenceOrigin;
  readonly statement: string;
  readonly citation: string;
}

/** Computed statutory appeal deadline, remaining days, and holiday roll-forward metadata. */
export interface DeadlineSummary {
  readonly noticeDateIso: string | null;
  readonly computedDeadlineIso: string | null;
  readonly daysRemaining: number | null;
  readonly isExpired: boolean;
  readonly goodCauseEligible: boolean;
  readonly holidaysApplied: readonly string[];
  readonly ruleApplied: string;
}

/** Partition of required, present, and missing supporting documents for an appeal. */
export interface DocumentGapSummary {
  readonly requiredDocuments: readonly string[];
  readonly verifiedPresent: readonly string[];
  readonly missingDocuments: readonly string[];
}

/** Single human-actionable step in the compiled civic rights action plan. */
export interface CompiledActionStep {
  readonly stepNumber: number;
  readonly title: string;
  readonly instruction: string;
  readonly deadlineIso: string | null;
  readonly requiresHumanSignOff: boolean;
}

/** Complete verified action packet returned by the AdhikarAI compiler. */
export interface CompiledAdhikarPlan {
  readonly planId: string;
  readonly generatedAtIso: string;
  readonly urgency: UrgencyTier;
  readonly extractorMode: "GEMINI_LIVE" | "DETERMINISTIC_FALLBACK";
  readonly deadlineSummary: DeadlineSummary;
  readonly documentGap: DocumentGapSummary;
  readonly claims: readonly EpistemicClaim[];
  readonly actions: readonly CompiledActionStep[];
  readonly formalAppealDraft: string;
  readonly safetyDisclaimer: string;
}
