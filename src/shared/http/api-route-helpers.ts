import { NextResponse } from "next/server";
import type { z } from "zod";
import { getEnv } from "@/shared/configuration/env";
import { AppError, isAppError } from "@/shared/errors/app-error";
import { redactingLogger } from "@/shared/utilities/redacting-logger";

const MAX_PAYLOAD_BYTES = 14 * 1024 * 1024;

interface RateChecker {
  check(key: string): { readonly allowed: boolean; readonly retryAfterSeconds: number };
}

function enforceAllowedOrigin(request: Request): void {
  const allowedRaw = getEnv().ALLOWED_ORIGINS;
  if (!allowedRaw) return;
  const origin = request.headers.get("origin");
  if (!origin) return;
  const allowed = allowedRaw.split(",").map((item) => item.trim()).filter(Boolean);
  if (!allowed.includes(origin)) {
    throw new AppError("FORBIDDEN_ORIGIN", 403, "Request origin is not permitted.");
  }
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("origin") ?? "anonymous";
}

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

export function handleRouteError(error: unknown, logContext: string, fallbackMessage: string): NextResponse {
  if (isAppError(error)) {
    const headers = error.retryAfterSeconds ? { "Retry-After": String(error.retryAfterSeconds) } : undefined;
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.statusCode, ...(headers ? { headers } : {}) },
    );
  }
  redactingLogger.error(logContext, { reason: error instanceof Error ? error.message : String(error) });
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: fallbackMessage } }, { status: 500 });
}
