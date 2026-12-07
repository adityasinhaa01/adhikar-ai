import type { NoticeCategory, VerifiedStatuteRecord } from "@/domain/models/adhikar-types";

export interface StatutoryVerificationInput {
  readonly category: NoticeCategory;
  readonly citation: string | null;
  readonly locationContext?: string | undefined;
  readonly targetYear: number;
}

export interface StatutoryVerificationOutput {
  readonly records: readonly VerifiedStatuteRecord[];
  readonly holidayDatesIso: readonly string[];
}

export interface StatutoryVerifierPort {
  verify(input: StatutoryVerificationInput): Promise<StatutoryVerificationOutput>;
}
