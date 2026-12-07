import { describe, expect, it } from "vitest";
import { solveEvidenceGaps } from "@/domain/policies/evidence-gap-solver";

describe("solveEvidenceGaps", () => {
  it("partitions present and missing documents using token matching (length > 3)", () => {
    const result = solveEvidenceGaps("BENEFIT_TERMINATION", [
      "Signed   termination notice",
      "Photo identification card",
    ]);

    expect(result.requiredDocuments).toEqual([
      "Written termination or adverse action notice",
      "Recent household income or paystub proof",
      "Government-issued photo identification",
      "Proof of current residence or lease",
    ]);
    expect(result.verifiedPresent).toEqual([
      "Written termination or adverse action notice",
      "Government-issued photo identification",
    ]);
    expect(result.missingDocuments).toEqual([
      "Recent household income or paystub proof",
      "Proof of current residence or lease",
    ]);
  });

  it("ignores short tokens (length <= 3) so 3-letter words like 'pay' do not match", () => {
    const housing = solveEvidenceGaps("EVICTION_OR_HOUSING", ["or"]);
    expect(housing.verifiedPresent).toEqual([]);
    expect(housing.requiredDocuments).toEqual([
      "Written eviction or cure-or-quit notice",
      "Signed residential lease agreement",
      "Rent payment receipts or ledger history",
    ]);
    const wageGap = solveEvidenceGaps("WAGE_OR_UTILITY", ["pay"]);
    expect(wageGap.verifiedPresent).toEqual([]);
    expect(wageGap.requiredDocuments).toEqual([
      "Utility disconnection or wage dispute notice",
      "Account billing statement or pay records",
      "Medical necessity or hardship certification",
    ]);
    expect(solveEvidenceGaps("WAGE_OR_UTILITY", ["utility-disconnection"]).verifiedPresent).toEqual([
      "Utility disconnection or wage dispute notice",
    ]);
  });

  it("supports DISABILITY_DENIAL, WAGE_OR_UTILITY, and OTHER categories with exact required docs", () => {
    const dis = solveEvidenceGaps("DISABILITY_DENIAL", ["physician evaluation"]);
    expect(dis.requiredDocuments).toEqual([
      "Official disability determination denial letter",
      "Treating physician clinical evaluation records",
      "Work history and functional limitation summary",
    ]);
    expect(dis.verifiedPresent).toEqual(["Treating physician clinical evaluation records"]);

    const other = solveEvidenceGaps("OTHER", ["timeline record"]);
    expect(other.requiredDocuments).toEqual([
      "Complete copy of the official agency notice",
      "Government-issued photo identification",
      "Supporting timeline or correspondence record",
    ]);
    expect(other.verifiedPresent).toEqual(["Supporting timeline or correspondence record"]);
  });
});
