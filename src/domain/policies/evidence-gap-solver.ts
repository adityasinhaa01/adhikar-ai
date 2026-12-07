import type { DocumentGapSummary, NoticeCategory } from "@/domain/models/adhikar-types";

const REQUIRED_DOCS_BY_CATEGORY: Record<NoticeCategory, readonly string[]> = {
  BENEFIT_TERMINATION: [
    "Written termination or adverse action notice",
    "Recent household income or paystub proof",
    "Government-issued photo identification",
    "Proof of current residence or lease",
  ],
  EVICTION_OR_HOUSING: [
    "Written eviction or cure-or-quit notice",
    "Signed residential lease agreement",
    "Rent payment receipts or ledger history",
  ],
  DISABILITY_DENIAL: [
    "Official disability determination denial letter",
    "Treating physician clinical evaluation records",
    "Work history and functional limitation summary",
  ],
  WAGE_OR_UTILITY: [
    "Utility disconnection or wage dispute notice",
    "Account billing statement or pay records",
    "Medical necessity or hardship certification",
  ],
  OTHER: [
    "Complete copy of the official agency notice",
    "Government-issued photo identification",
    "Supporting timeline or correspondence record",
  ],
};

function tokenize(text: string): ReadonlySet<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s/)
    .filter((token) => token.length > 3);
  return new Set(words);
}

function matchesRequirement(requirement: string, submittedTokenSets: readonly ReadonlySet<string>[]): boolean {
  const reqTokens = tokenize(requirement);
  for (const token of reqTokens) {
    if (submittedTokenSets.some((docTokens) => docTokens.has(token))) {
      return true;
    }
  }
  return false;
}

/** Partitions category-specific required evidence into verified-present and missing documents using token matching. */
export function solveEvidenceGaps(
  category: NoticeCategory,
  submittedDocuments: readonly string[],
): DocumentGapSummary {
  const requiredDocuments = REQUIRED_DOCS_BY_CATEGORY[category];
  const submittedTokenSets = submittedDocuments.map(tokenize);
  const verifiedPresent: string[] = [];
  const missingDocuments: string[] = [];

  for (const reqDoc of requiredDocuments) {
    if (matchesRequirement(reqDoc, submittedTokenSets)) {
      verifiedPresent.push(reqDoc);
    } else {
      missingDocuments.push(reqDoc);
    }
  }

  return {
    requiredDocuments,
    verifiedPresent,
    missingDocuments,
  };
}
