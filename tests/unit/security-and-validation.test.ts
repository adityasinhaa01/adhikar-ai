import { describe, expect, it, vi } from "vitest";
import { AppError, isAppError } from "@/shared/errors/app-error";
import { getEnv } from "@/shared/configuration/env";
import { redactPii, redactingLogger } from "@/shared/utilities/redacting-logger";
import { assertValidMagicBytes } from "@/shared/validation/magic-bytes";
import { SlidingWindowLimiter } from "@/infrastructure/security/sliding-window-limiter";
import { Sha256TtlCache } from "@/infrastructure/security/sha256-cache";
import { postCompileRequest } from "@/features/workspace/compile-api-client";

describe("AppError & Env", () => {
  it("constructs AppError with optional retryAfterSeconds", () => {
    const err = new AppError("RATE_LIMIT", 429, "Slow down", 15);
    expect(isAppError(err)).toBe(true);
    expect(err.retryAfterSeconds).toBe(15);
    expect(isAppError(new Error("plain"))).toBe(false);
  });

  it("parses env defaults and treats blank GEMINI_API_KEY as undefined", () => {
    const prev = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "   ";
    const env = getEnv();
    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.GEMINI_MODEL).toBe("gemini-3.5-flash-lite");
    process.env.GEMINI_API_KEY = "test-api-key";
    expect(getEnv().GEMINI_API_KEY).toBe("test-api-key");
    process.env.GEMINI_API_KEY = prev;
  });
});

describe("redactingLogger & redactPii", () => {
  it("redacts emails, SSNs, phone numbers, and API keys", () => {
    const input =
      "Contact john.doe@example.com or 555-123-4567, SSN 123-45-6789, key AIzaSyD-1234567890abcdef";
    const redacted = redactPii(input);
    expect(redacted).not.toContain("john.doe@example.com");
    expect(redacted).not.toContain("555-123-4567");
    expect(redacted).not.toContain("123-45-6789");
    expect(redacted).not.toContain("AIzaSyD");
    expect(redacted).toContain("[REDACTED_EMAIL]");
    expect(redacted).toContain("[REDACTED_PHONE]");
    expect(redacted).toContain("[REDACTED_SSN]");
    expect(redacted).toContain("[REDACTED_SECRET]");
  });

  it("logs redacted JSON entries for info, warn, and error", () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    redactingLogger.info("User test@example.com", { phone: "555-222-3333", count: 1 });
    redactingLogger.warn("Warning");
    redactingLogger.error("Error", { ssn: "123-45-6789" });

    expect(infoSpy).toHaveBeenCalledOnce();
    expect(infoSpy.mock.calls[0]?.[0]).toContain("[REDACTED_EMAIL]");
    expect(warnSpy).toHaveBeenCalledOnce();
    expect(errorSpy.mock.calls[0]?.[0]).toContain("[REDACTED_SSN]");

    infoSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });
});

describe("assertValidMagicBytes", () => {
  it("accepts valid PNG, JPEG, PDF, WEBP, WAV, MP3, and WEBM signatures", () => {
    expect(assertValidMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d]).toString("base64"), "image/png")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString("base64"), "image/jpeg")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from("%PDF-1.7\n").toString("base64"), "application/pdf")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from("RIFF1234WEBP").toString("base64"), "image/webp")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from("RIFF1234WAVE").toString("base64"), "audio/wav")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0x49, 0x44, 0x33, 0x04]).toString("base64"), "audio/mpeg")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0xff, 0xfb, 0x90, 0x00]).toString("base64"), "audio/mpeg")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0xff, 0xf3, 0x90, 0x00]).toString("base64"), "audio/mpeg")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0xff, 0xf2, 0x90, 0x00]).toString("base64"), "audio/mpeg")).toBeInstanceOf(Buffer);
    expect(assertValidMagicBytes(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]).toString("base64"), "audio/webm")).toBeInstanceOf(Buffer);
  });

  it("rejects mismatched magic bytes or short payloads with 415 INVALID_FILE_SIGNATURE", () => {
    const fakePng = Buffer.from("not-a-png").toString("base64");
    expect(() => assertValidMagicBytes(fakePng, "image/png")).toThrow(AppError);
    expect(() => assertValidMagicBytes(Buffer.from("RIFF").toString("base64"), "image/webp")).toThrow(AppError);
    try {
      assertValidMagicBytes(Buffer.from([0x01, 0x02]).toString("base64"), "image/jpeg");
    } catch (err) {
      expect(isAppError(err) && err.statusCode).toBe(415);
    }
  });
});

describe("SlidingWindowLimiter & Sha256TtlCache", () => {
  it("enforces sliding-window limits and resets after window expires", () => {
    const limiter = new SlidingWindowLimiter(2, 10_000);
    expect(limiter.check("ip1", 1000)).toEqual({ allowed: true, remaining: 1, retryAfterSeconds: 0 });
    expect(limiter.check("ip1", 2000)).toEqual({ allowed: true, remaining: 0, retryAfterSeconds: 0 });
    const blocked = limiter.check("ip1", 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(8);
    expect(limiter.check("ip1", 12_000).allowed).toBe(true);

    const zeroLimiter = new SlidingWindowLimiter(0, 1000);
    expect(zeroLimiter.check("ip2", 5000).allowed).toBe(false);

    const boundedLimiter = new SlidingWindowLimiter(5, 10_000, 2);
    boundedLimiter.check("k1", 1000);
    boundedLimiter.check("k2", 1100);
    boundedLimiter.check("k1", 1200); // refreshes k1 recency
    boundedLimiter.check("k3", 1300); // evicts k2
    expect(boundedLimiter.size).toBe(2);
    expect(boundedLimiter.check("k1", 1400).remaining).toBe(2);
  });

  it("throws status fallback message when API error body lacks message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({}), { status: 502 })),
    );
    await expect(
      postCompileRequest({ citizenText: "Notice text 12345", locationContext: " ", attachments: [] }),
    ).rejects.toThrow("Request failed with status 502");
    vi.unstubAllGlobals();
  });

  it("evicts LRU entries and expires entries past TTL", () => {
    const cache = new Sha256TtlCache<string>(2, 5000);
    const k1 = Sha256TtlCache.computeDigest(["a"]);
    const k2 = Sha256TtlCache.computeDigest(["b"]);
    const k3 = Sha256TtlCache.computeDigest(["c"]);

    cache.set(k1, "v1", 1000);
    cache.set(k2, "v2", 1000);
    expect(cache.get(k1, 2000)).toBe("v1"); // promotes k1
    cache.set(k3, "v3", 2000); // evicts k2
    expect(cache.get(k2, 2500)).toBeUndefined();
    expect(cache.get(k1, 2500)).toBe("v1");
    expect(cache.size).toBe(2);
    cache.set(k1, "v1-updated", 2500);
    expect(cache.get(k1, 2600)).toBe("v1-updated");
    expect(cache.get(k1, 8000)).toBeUndefined(); // expired

    const defaultCache = new Sha256TtlCache<string>();
    defaultCache.set("d1", "ok", 1000);
    expect(defaultCache.size).toBe(1);
  });
});
