import type {
  StatutoryVerificationInput,
  StatutoryVerificationOutput,
  StatutoryVerifierPort,
} from "@/application/ports/statutory-verifier-port";
import type { VerifiedStatuteRecord } from "@/domain/models/adhikar-types";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { fetchCensusJurisdiction } from "@/infrastructure/verifiers/census-geo-verifier";
import { VerifierCircuitBreaker } from "@/infrastructure/verifiers/circuit-breaker";
import { fetchFederalRegisterStatutes } from "@/infrastructure/verifiers/federal-register-verifier";
import { fetchNagerUsHolidays } from "@/infrastructure/verifiers/nager-holiday-verifier";

/** Concurrent public statutory verifier with per-provider circuit breakers and Promise.allSettled degradation. */
export class CompositeStatutoryVerifier implements StatutoryVerifierPort {
  private readonly frBreaker = new VerifierCircuitBreaker();
  private readonly holidayBreaker = new VerifierCircuitBreaker();
  private readonly geoBreaker = new VerifierCircuitBreaker();

  public async verify(input: StatutoryVerificationInput): Promise<StatutoryVerificationOutput> {
    const [frResult, holidayResult, geoResult] = await Promise.allSettled([
      this.frBreaker.execute(() => fetchFederalRegisterStatutes(input.category, input.citation)),
      this.holidayBreaker.execute(() => fetchNagerUsHolidays(input.targetYear)),
      this.geoBreaker.execute(() => fetchCensusJurisdiction(input.locationContext)),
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
