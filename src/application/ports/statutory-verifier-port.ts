import type { NoticeCategory, VerifiedStatuteRecord } from "@/domain/models/adhikar-types";

/** Input parameters for concurrent public statutory, holiday, and jurisdiction verification. */
export interface StatutoryVerificationInput {
  readonly category: NoticeCategory;
  readonly citation: string | null;
  readonly locationContext?: string | undefined;
  readonly targetYear: number;
}

/** Aggregated statutory records and resolved public holiday dates from external verifiers. */
export interface StatutoryVerificationOutput {
  readonly records: readonly VerifiedStatuteRecord[];
  readonly holidayDatesIso: readonly string[];
}

/** Application port for verifying citations, holidays, and jurisdiction records concurrently. */
export interface StatutoryVerifierPort {
  verify(input: StatutoryVerificationInput): Promise<StatutoryVerificationOutput>;
}
