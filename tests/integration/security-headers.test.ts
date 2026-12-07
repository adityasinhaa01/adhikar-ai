import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { GET as healthGet } from "@/app/api/health/route";

describe("Security headers & /api/health hardening", () => {
  it("enforces strict HTTP security headers in next.config.ts", async () => {
    const headerRules = await nextConfig.headers?.();
    const globalHeaders = headerRules?.[0]?.headers ?? [];
    const headerMap = new Map(globalHeaders.map((h) => [h.key, h.value]));

    expect(headerMap.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(headerMap.get("Strict-Transport-Security")).toBe("max-age=63072000; includeSubDomains; preload");
    expect(headerMap.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headerMap.get("Permissions-Policy")).toContain("camera=()");
  });

  it("sets Cache-Control: no-store on GET /api/health", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
