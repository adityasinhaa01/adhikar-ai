export type NoticeCategory =
  | "BENEFIT_TERMINATION"
  | "EVICTION_OR_HOUSING"
  | "DISABILITY_DENIAL"
  | "WAGE_OR_UTILITY"
  | "OTHER";

export type UrgencyTier = "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | "UNKNOWN";

export type EvidenceOrigin =
  | "VERIFIED_STATUTE_API"
  | "DOCUMENT_EXTRACTED"
  | "USER_REPORTED"
  | "POLICY_INFERRED"
  | "MISSING_REQUIRED";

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

export interface VerifiedStatuteRecord {
  readonly source: "FEDERAL_REGISTER" | "NAGER_HOLIDAYS" | "CENSUS_GEO";
  readonly referenceId: string;
  readonly title: string;
  readonly summary: string;
  readonly verifiedUrl: string;
}

export interface EpistemicClaim {
  readonly id: string;
  readonly origin: EvidenceOrigin;
  readonly statement: string;
  readonly citation: string;
}

export interface DeadlineSummary {
  readonly noticeDateIso: string | null;
  readonly computedDeadlineIso: string | null;
  readonly daysRemaining: number | null;
  readonly isExpired: boolean;
  readonly goodCauseEligible: boolean;
  readonly holidaysApplied: readonly string[];
  readonly ruleApplied: string;
}

export interface DocumentGapSummary {
  readonly requiredDocuments: readonly string[];
  readonly verifiedPresent: readonly string[];
  readonly missingDocuments: readonly string[];
}

export interface CompiledActionStep {
  readonly stepNumber: number;
  readonly title: string;
  readonly instruction: string;
  readonly deadlineIso: string | null;
  readonly requiresHumanSignOff: boolean;
}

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
