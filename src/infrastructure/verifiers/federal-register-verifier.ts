import { z } from "zod";
import type { NoticeCategory, VerifiedStatuteRecord } from "@/domain/models/adhikar-types";
import { httpFetchJson } from "@/infrastructure/verifiers/http-fetch-json";

const FederalRegisterSchema = z.object({
  results: z
    .array(
      z.object({
        document_number: z.string(),
        title: z.string(),
        abstract: z.string().nullable().optional(),
        html_url: z.string().url(),
      }),
    )
    .default([]),
});

const CATEGORY_TERMS: Record<NoticeCategory, string> = {
  BENEFIT_TERMINATION: "SNAP Medicaid fair hearing adverse action notice",
  EVICTION_OR_HOUSING: "HUD tenant eviction notice right to cure",
  DISABILITY_DENIAL: "Social Security disability reconsideration appeal",
  WAGE_OR_UTILITY: "utility disconnection moratorium wage protection",
  OTHER: "administrative appeal due process notice",
};

/** Queries the Federal Register API for verified statutory/regulatory documents matching a notice citation. */
export async function fetchFederalRegisterStatutes(
  category: NoticeCategory,
  citation: string | null,
): Promise<readonly VerifiedStatuteRecord[]> {
  const term = citation ? `${citation} ${CATEGORY_TERMS[category]}` : CATEGORY_TERMS[category];
  const url = `https://www.federalregister.gov/api/v1/documents.json?per_page=2&conditions[term]=${encodeURIComponent(term)}`;
  const data = await httpFetchJson(url, FederalRegisterSchema);

  return (data.results ?? []).map((doc) => ({
    source: "FEDERAL_REGISTER",
    referenceId: doc.document_number,
    title: doc.title,
    summary: doc.abstract ?? "Federal Register regulatory record.",
    verifiedUrl: doc.html_url,
  }));
}
