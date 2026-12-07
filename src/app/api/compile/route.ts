import { NextResponse } from "next/server";
import { compileAdhikarPlanUseCase } from "@/application/use-cases/compile-adhikar-plan";
import { getRuntimeServices } from "@/infrastructure/composition/service-factory";
import { Sha256TtlCache } from "@/infrastructure/security/sha256-cache";
import {
  handleRouteError,
  jsonWithCors,
  parseGuardedJsonBody,
} from "@/shared/http/api-route-helpers";

export { handleCorsPreflight as OPTIONS } from "@/shared/http/api-route-helpers";
import { CompileRequestSchema, type CompileRequestInput } from "@/shared/validation/compile-schemas";
import { assertValidMagicBytes } from "@/shared/validation/magic-bytes";

function buildCacheKey(payload: CompileRequestInput): string {
  const normalizedText = payload.citizenText.normalize("NFC").trim();
  const location = payload.locationContext?.trim() ?? "";
  const attachmentDigests = payload.attachments.map((att) => {
    const buffer = assertValidMagicBytes(att.base64Data, att.mimeType);
    return Sha256TtlCache.computeDigest([att.mimeType, buffer.toString("base64")]);
  });
  return Sha256TtlCache.computeDigest([normalizedText, location, ...attachmentDigests]);
}

/** Handles `POST /api/compile` with origin/rate/magic-byte guards, SHA-256 caching, and neuro-symbolic compilation. */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const services = getRuntimeServices();
    const payload = await parseGuardedJsonBody(request, services.limiter, CompileRequestSchema);
    const cacheKey = buildCacheKey(payload);
    const cached = services.cache.get(cacheKey);
    if (cached) {
      return jsonWithCors(request, { plan: cached, cached: true }, 200);
    }

    const plan = await compileAdhikarPlanUseCase(
      {
        citizenText: payload.citizenText,
        locationContext: payload.locationContext,
        attachments: payload.attachments,
      },
      { extractor: services.extractor, verifier: services.verifier },
    );

    services.cache.set(cacheKey, plan);
    return jsonWithCors(request, { plan, cached: false }, 200);
  } catch (error) {
    return handleRouteError(error, "Unhandled compile route failure", "Unable to compile action plan.", request);
  }
}
