import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { OPTIONS as compileOptions, POST as compilePost } from "@/app/api/compile/route";
import { resetRuntimeServicesForTest } from "@/infrastructure/composition/service-factory";

describe("/api/health & /api/compile integration", () => {
  beforeEach(() => {
    resetRuntimeServicesForTest();
    process.env.ALLOWED_ORIGINS = "http://localhost:3000";
    process.env.RATE_LIMIT_MAX_REQUESTS = "3";
    delete process.env.GEMINI_API_KEY;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify([]), { status: 200 })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.ALLOWED_ORIGINS;
    delete process.env.RATE_LIMIT_MAX_REQUESTS;
  });

  it("returns health status", async () => {
    const res = await healthGet(new Request("http://localhost:3000/api/health"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.model).toBe("gemini-3.5-flash-lite");
  });

  it("compiles a plan and serves SHA-256 cached response on duplicate request", async () => {
    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]).toString("base64");
    const payload = {
      citizenText: "From: State SNAP Office. Notice dated 2026-06-01. Appeal within 10 business days.",
      locationContext: "Austin, TX",
      attachments: [{ name: "notice.png", mimeType: "image/png", base64Data: pngBytes }],
    };

    const req1 = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body: JSON.stringify(payload),
    });
    const res1 = await compilePost(req1);
    expect(res1.status).toBe(200);
    const data1 = await res1.json();
    expect(data1.cached).toBe(false);
    expect(data1.plan.extractorMode).toBe("DETERMINISTIC_FALLBACK");

    const req2 = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body: JSON.stringify(payload),
    });
    const res2 = await compilePost(req2);
    expect(res2.status).toBe(200);
    const data2 = await res2.json();
    expect(data2.cached).toBe(true);
    expect(data2.plan.planId).toBe(data1.plan.planId);
  });

  it("rejects forbidden origin (403), invalid JSON (400), invalid magic bytes (415), and rate limit (429)", async () => {
    const badOrigin = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { origin: "https://evil.example" },
      body: "{}",
    });
    expect((await compilePost(badOrigin)).status).toBe(403);

    const badJson = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.1" },
      body: "{not-json",
    });
    expect((await compilePost(badJson)).status).toBe(400);

    const badValidation = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ citizenText: "short" }),
    });
    expect((await compilePost(badValidation)).status).toBe(400);

    const badMagic = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        citizenText: "Valid length citizen notice text for magic byte test.",
        attachments: [
          {
            name: "fake.pdf",
            mimeType: "application/pdf",
            base64Data: Buffer.from("not-pdf-bytes").toString("base64"),
          },
        ],
      }),
    });
    expect((await compilePost(badMagic)).status).toBe(415);

    const rateLimited = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.1" },
      body: "{}",
    });
    const res429 = await compilePost(rateLimited);
    expect(res429.status).toBe(429);
    expect(res429.headers.get("Retry-After")).toBeTruthy();
  });

  it("rejects oversized payload with 413", async () => {
    const req = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "content-length": String(15 * 1024 * 1024) },
      body: "{}",
    });
    expect((await compilePost(req)).status).toBe(413);
  });

  it("returns 500 when an unexpected non-AppError is thrown", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const req = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "x-forwarded-for": "10.0.0.5, 10.0.0.6" },
      body: JSON.stringify({ citizenText: "Valid notice text for 500 error test." }),
    });
    vi.spyOn(req, "text").mockRejectedValueOnce("non-error-throw");
    const res = await compilePost(req);
    expect(res.status).toBe(500);
    const req2 = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.7" },
      body: JSON.stringify({ citizenText: "Valid notice text for 500 error test." }),
    });
    vi.spyOn(req2, "text").mockRejectedValueOnce(new Error("Stream failure"));
    expect((await compilePost(req2)).status).toBe(500);

    const hugeReq = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      body: "{}",
    });
    vi.spyOn(hugeReq, "text").mockResolvedValueOnce("x".repeat(14 * 1024 * 1024 + 5));
    expect((await compilePost(hugeReq)).status).toBe(413);
    errSpy.mockRestore();
  });

  it("handles CORS OPTIONS preflight for allowed and disallowed origins", async () => {
    const okRes = await compileOptions(
      new Request("http://localhost:3000/api/compile", {
        method: "OPTIONS",
        headers: { origin: "http://localhost:3000" },
      }),
    );
    expect(okRes.status).toBe(204);
    expect(okRes.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");

    const badRes = await compileOptions(
      new Request("http://localhost:3000/api/compile", {
        method: "OPTIONS",
        headers: { origin: "https://blocked.example" },
      }),
    );
    expect(badRes.status).toBe(403);
  });

  it("handles requests without ALLOWED_ORIGINS and without notice date", async () => {
    delete process.env.ALLOWED_ORIGINS;
    const req = new Request("http://localhost:3000/api/compile", {
      method: "POST",
      body: JSON.stringify({
        citizenText: "General administrative notice without a specific date or window.",
      }),
    });
    const res = await compilePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.plan.deadlineSummary.computedDeadlineIso).toBeNull();
  });
});
