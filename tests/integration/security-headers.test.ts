import { describe, expect, it, vi, afterEach } from "vitest";
import nextConfig from "../../next.config";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as compilePost } from "@/app/api/compile/route";
import { POST as clarifyPost } from "@/app/api/clarify/route";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("Security headers, /api/health hardening & X-Request-Id correlation", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enforces strict HTTP security headers in next.config.ts", async () => {
    const headerRules = await nextConfig.headers?.();
    const globalHeaders = headerRules?.[0]?.headers ?? [];
    const headerMap = new Map(globalHeaders.map((h) => [h.key, h.value]));

    const csp = headerMap.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(headerMap.get("Strict-Transport-Security")).toBe("max-age=63072000; includeSubDomains; preload");
    expect(headerMap.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headerMap.get("Permissions-Policy")).toContain("camera=()");
  });

  it("sets Cache-Control: no-store and propagates X-Request-Id across health, compile, and clarify", async () => {
    const incomingId = "123e4567-e89b-42d3-a456-426614174000";
    const healthRes = await healthGet(new Request("http://localhost:3000/api/health", { headers: { "x-request-id": incomingId } }));
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers.get("Cache-Control")).toBe("no-store");
    expect(healthRes.headers.get("X-Request-Id")).toBe(incomingId);

    vi.spyOn(console, "warn").mockImplementation(() => {});
    const compileRes = await compilePost(
      new Request("http://localhost:3000/api/compile", {
        method: "POST",
        headers: { origin: "http://localhost:3000", "x-request-id": incomingId },
        body: "{}",
      }),
    );
    expect(compileRes.headers.get("X-Request-Id")).toBe(incomingId);
    expect(compileRes.headers.get("Access-Control-Expose-Headers")).toBe("X-Request-Id");

    const clarifyRes = await clarifyPost(
      new Request("http://localhost:3000/api/clarify", {
        method: "POST",
        headers: { origin: "http://localhost:3000", "x-request-id": "invalid-id" },
        body: "{}",
      }),
    );
    expect(clarifyRes.headers.get("X-Request-Id")).toMatch(UUID_PATTERN);
    expect(clarifyRes.headers.get("Access-Control-Expose-Headers")).toBe("X-Request-Id");
  });
});
