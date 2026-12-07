import { z } from "zod";
import type { VerifiedStatuteRecord } from "@/domain/models/adhikar-types";
import { httpFetchJson } from "@/infrastructure/verifiers/http-fetch-json";

const NagerHolidaySchema = z.array(
  z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    localName: z.string(),
    name: z.string(),
  }),
);

interface HolidayVerificationResult {
  readonly holidayDatesIso: readonly string[];
  readonly records: readonly VerifiedStatuteRecord[];
}

/** Fetches US federal public holidays for a given year from the Nager.Date API. */
export async function fetchNagerUsHolidays(year: number): Promise<HolidayVerificationResult> {
  const safeYear = Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : new Date().getUTCFullYear();
  const url = `https://date.nager.at/api/v3/PublicHolidays/${safeYear}/US`;
  const holidays = await httpFetchJson(url, NagerHolidaySchema);

  return {
    holidayDatesIso: holidays.map((h) => h.date),
    records: [
      {
        source: "NAGER_HOLIDAYS",
        referenceId: `US-${safeYear}`,
        title: `US Federal & Public Holidays (${safeYear})`,
        summary: `Verified ${holidays.length} official US public holidays for statutory deadline calculation.`,
        verifiedUrl: url,
      },
    ],
  };
}
