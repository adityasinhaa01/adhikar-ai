import { describe, expect, it, vi, afterEach } from "vitest";
import { VerifierCircuitBreaker } from "@/infrastructure/verifiers/circuit-breaker";
import { CompositeStatutoryVerifier } from "@/infrastructure/verifiers/composite-statutory-verifier";

describe("CompositeStatutoryVerifier contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches Federal Register, Nager Holidays, and Census Geo concurrently", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("federalregister.gov")) {
        return new Response(
          JSON.stringify({
            results: [
              {
                document_number: "2026-001",
                title: "SNAP Fair Hearing Procedures",
                abstract: "Governs 10-day appeal window.",
                html_url: "https://www.federalregister.gov/d/2026-001",
              },
            ],
          }),
          { status: 200 },
        );
      }
      if (url.includes("date.nager.at")) {
        return new Response(
          JSON.stringify([{ date: "2026-06-19", localName: "Juneteenth", name: "Juneteenth" }]),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          result: { addressMatches: [{ matchedAddress: "100 Main St, Austin, TX 78701" }] },
        }),
        { status: 200 },
      );
    });

    vi.stubGlobal("fetch", fetchMock);

    const verifier = new CompositeStatutoryVerifier();
    const result = await verifier.verify({
      category: "BENEFIT_TERMINATION",
      citation: "7 CFR 273.15",
      locationContext: "100 Main St, Austin, TX",
      targetYear: 2026,
    });

    expect(result.holidayDatesIso).toEqual(["2026-06-19"]);
    expect(result.records.map((r) => r.source)).toEqual([
      "FEDERAL_REGISTER",
      "NAGER_HOLIDAYS",
      "CENSUS_GEO",
    ]);
  });

  it("degrades gracefully via Promise.allSettled when upstream APIs fail", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Service Unavailable", { status: 503 })),
    );

    const verifier = new CompositeStatutoryVerifier();
    const result = await verifier.verify({
      category: "OTHER",
      citation: null,
      locationContext: "Austin, TX",
      targetYear: 1999,
    });

    expect(result.records).toEqual([]);
    expect(result.holidayDatesIso).toEqual([]);
    expect(warnSpy).toHaveBeenCalledTimes(3);
  });

  it("handles empty Census matches and missing abstract or omitted results in Federal Register", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("federalregister.gov")) {
          return new Response(
            JSON.stringify({
              results: [
                {
                  document_number: "FR-2",
                  title: "Due Process Notice",
                  abstract: null,
                  html_url: "https://www.federalregister.gov/d/FR-2",
                },
              ],
            }),
            { status: 200 },
          );
        }
        if (url.includes("date.nager.at")) {
          return new Response(JSON.stringify([]), { status: 200 });
        }
        return new Response(JSON.stringify({ result: {} }), { status: 200 });
      }),
    );

    const verifier = new CompositeStatutoryVerifier();
    const result = await verifier.verify({
      category: "OTHER",
      citation: null,
      locationContext: "   ",
      targetYear: 2026,
    });

    expect(result.records[0]?.summary).toBe("Federal Register regulatory record.");
    expect(result.records.some((r) => r.source === "CENSUS_GEO")).toBe(false);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({}), { status: 200 })),
    );
    const emptyRes = await verifier.verify({
      category: "OTHER",
      citation: null,
      locationContext: "Austin, TX",
      targetYear: 2026,
    });
    expect(emptyRes.records).toEqual([]);
  });

  it("opens VerifierCircuitBreaker after threshold failures and recovers after cooldown", async () => {
    let now = 1000;
    const breaker = new VerifierCircuitBreaker(2, 5000, () => now);
    expect(breaker.getState()).toBe("CLOSED");

    await expect(breaker.execute(async () => { throw new Error("fail-1"); })).rejects.toThrow("fail-1");
    expect(breaker.getState()).toBe("CLOSED");

    await expect(breaker.execute(async () => { throw new Error("fail-2"); })).rejects.toThrow("fail-2");
    expect(breaker.getState()).toBe("OPEN");

    await expect(breaker.execute(async () => "should-not-run")).rejects.toThrow("OPEN");

    now += 5000;
    expect(breaker.getState()).toBe("HALF_OPEN");
    await expect(breaker.execute(async () => "recovered")).resolves.toBe("recovered");
    expect(breaker.getState()).toBe("CLOSED");
  });
});
