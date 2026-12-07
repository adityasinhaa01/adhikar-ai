import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { getEnv } from "@/shared/configuration/env";
import { AppError, isAppError } from "@/shared/errors/app-error";
import { redactingLogger } from "@/shared/utilities/redacting-logger";

const MAX_PAYLOAD_BYTES = 14 * 1024 * 1024;

interface RateChecker {
  check(key: string): { readonly allowed: boolean; readonly retryAfterSeconds: number };
}

function parseAllowedOrigins(): readonly string[] {
  const allowedRaw = getEnv().ALLOWED_ORIGINS;
  return allowedRaw ? allowedRaw.split(",").map((item) => item.trim()).filter(Boolean) : [];
}

function enforceAllowedOrigin(request: Request): void {
  const allowed = parseAllowedOrigins();
  if (allowed.length === 0) return;
  const origin = request.headers.get("origin");
  if (!origin) return;
  if (!allowed.includes(origin)) {
    throw new AppError("FORBIDDEN_ORIGIN", 403, "Request origin is not permitted.");
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Resolves a valid incoming `x-request-id` UUID or generates a fresh correlation UUID. */
export function resolveRequestId(request?: Request): string {
  const incoming = request?.headers.get("x-request-id")?.trim();
  return incoming && UUID_REGEX.test(incoming) ? incoming : crypto.randomUUID();
}

function buildCorsHeaders(request?: Request): Record<string, string> {
  const origin = request?.headers.get("origin");
  if (!origin) return {};
  const allowed = parseAllowedOrigins();
  if (allowed.length > 0 && !allowed.includes(origin)) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Request-Id",
    "Access-Control-Expose-Headers": "X-Request-Id",
    Vary: "Origin",
  };
}

/** Handles CORS `OPTIONS` preflight requests against `ALLOWED_ORIGINS`. */
export function handleCorsPreflight(request: Request): NextResponse {
  try {
    enforceAllowedOrigin(request);
    return new NextResponse(null, { status: 204, headers: { ...buildCorsHeaders(request), "X-Request-Id": resolveRequestId(request) } });
  } catch (error) {
    return handleRouteError(error, "CORS preflight rejected", "Origin is not permitted.", request);
  }
}

/** Returns a JSON `NextResponse` with CORS and `X-Request-Id` correlation headers attached. */
export function jsonWithCors(request: Request, body: unknown, status = 200): NextResponse {
  const requestId = resolveRequestId(request);
  redactingLogger.info("API request completed", { requestId, status });
  return NextResponse.json(body, { status, headers: { ...buildCorsHeaders(request), "X-Request-Id": requestId } });
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("origin") ?? "anonymous";
}

/** Enforces origin, rate-limit, and 14 MB payload guards before parsing and Zod-validating JSON. */
export async function parseGuardedJsonBody<T>(
  request: Request,
  limiter: RateChecker,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): Promise<T> {
  enforceBoundaryGuards(request, limiter);
  return parseValidatedJsonBody(request, schema);
}

function assertWithinByteLimit(byteCount: number): void {
  if (Number.isFinite(byteCount) && byteCount > MAX_PAYLOAD_BYTES) {
    throw new AppError("PAYLOAD_TOO_LARGE", 413, "Request payload exceeds 14 MB limit.");
  }
}

function enforceBoundaryGuards(request: Request, limiter: RateChecker): void {
  enforceAllowedOrigin(request);
  const rate = limiter.check(getClientKey(request));
  if (!rate.allowed) {
    throw new AppError("RATE_LIMIT_EXCEEDED", 429, "Too many requests.", rate.retryAfterSeconds);
  }
}

async function parseValidatedJsonBody<T>(
  request: Request,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): Promise<T> {
  assertWithinByteLimit(Number(request.headers.get("content-length") ?? "0"));
  const rawText = await request.text();
  assertWithinByteLimit(Buffer.byteLength(rawText, "utf8"));
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new AppError("INVALID_JSON", 400, "Request body must be valid JSON.");
  }
  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError("VALIDATION_ERROR", 400, validated.error.issues.map((i) => i.message).join("; "));
  }
  return validated.data;
}

/** Converts thrown `AppError` or unexpected errors into sanitized JSON responses with CORS and `X-Request-Id` headers. */
export function handleRouteError(error: unknown, logContext: string, fallbackMessage: string, request?: Request): NextResponse {
  const requestId = resolveRequestId(request);
  const baseHeaders = { ...buildCorsHeaders(request), "X-Request-Id": requestId };
  if (isAppError(error)) {
    const headers = { ...baseHeaders, ...(error.retryAfterSeconds ? { "Retry-After": String(error.retryAfterSeconds) } : {}) };
    redactingLogger.warn(logContext, { requestId, code: error.code, statusCode: error.statusCode });
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.statusCode, headers });
  }
  redactingLogger.error(logContext, { requestId, reason: error instanceof Error ? error.message : String(error) });
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: fallbackMessage } }, { status: 500, headers: baseHeaders });
}
