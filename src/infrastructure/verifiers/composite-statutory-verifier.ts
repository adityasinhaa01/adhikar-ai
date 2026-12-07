import type {
  StatutoryVerificationInput,
  StatutoryVerificationOutput,
  StatutoryVerifierPort,
} from "@/application/ports/statutory-verifier-port";
import type { VerifiedStatuteRecord } from "@/domain/models/adhikar-types";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { fetchCensusJurisdiction } from "@/infrastructure/verifiers/census-geo-verifier";
import { fetchFederalRegisterStatutes } from "@/infrastructure/verifiers/federal-register-verifier";
import { fetchNagerUsHolidays } from "@/infrastructure/verifiers/nager-holiday-verifier";

export class CompositeStatutoryVerifier implements StatutoryVerifierPort {
  public async verify(input: StatutoryVerificationInput): Promise<StatutoryVerificationOutput> {
    const [frResult, holidayResult, geoResult] = await Promise.allSettled([
      fetchFederalRegisterStatutes(input.category, input.citation),
      fetchNagerUsHolidays(input.targetYear),
      fetchCensusJurisdiction(input.locationContext),
    ]);

    const records: VerifiedStatuteRecord[] = [];
    let holidayDatesIso: readonly string[] = [];

    if (frResult.status === "fulfilled") {
      records.push(...frResult.value);
    } else {
      redactingLogger.warn("Federal Register verifier failed", { reason: String(frResult.reason) });
    }

    if (holidayResult.status === "fulfilled") {
      holidayDatesIso = holidayResult.value.holidayDatesIso;
      records.push(...holidayResult.value.records);
    } else {
      redactingLogger.warn("Nager Holiday verifier failed", { reason: String(holidayResult.reason) });
    }

    if (geoResult.status === "fulfilled") {
      records.push(...geoResult.value);
    } else {
      redactingLogger.warn("Census Geo verifier failed", { reason: String(geoResult.reason) });
    }

    return { records, holidayDatesIso };
  }
}
