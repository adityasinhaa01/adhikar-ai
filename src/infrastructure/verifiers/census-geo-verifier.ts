import { z } from "zod";
import type { VerifiedStatuteRecord } from "@/domain/models/adhikar-types";
import { httpFetchJson } from "@/infrastructure/verifiers/http-fetch-json";

const CensusGeoSchema = z.object({
  result: z.object({
    addressMatches: z
      .array(
        z.object({
          matchedAddress: z.string(),
        }),
      )
      .default([]),
  }),
});

/** Queries the US Census Geocoder API to normalize a citizen's address or jurisdiction context. */
export async function fetchCensusJurisdiction(
  locationContext?: string,
): Promise<readonly VerifiedStatuteRecord[]> {
  const trimmed = locationContext?.trim();
  if (!trimmed) return [];

  const url = `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=${encodeURIComponent(trimmed)}&benchmark=Public_AR_Current&format=json`;
  const data = await httpFetchJson(url, CensusGeoSchema);
  const firstMatch = data.result.addressMatches?.[0];
  if (!firstMatch) return [];

  return [
    {
      source: "CENSUS_GEO",
      referenceId: "US-CENSUS-GEOCODER",
      title: "Verified Jurisdiction Location",
      summary: `Resolved location context to ${firstMatch.matchedAddress}.`,
      verifiedUrl: url,
    },
  ];
}
