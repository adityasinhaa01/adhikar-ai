import { NextResponse } from "next/server";
import { sanitizeCitizenInput } from "@/domain/sanitization/input-sanitizer";
import { getRuntimeServices } from "@/infrastructure/composition/service-factory";
import {
  handleRouteError,
  jsonWithCors,
  parseGuardedJsonBody,
} from "@/shared/http/api-route-helpers";

export { handleCorsPreflight as OPTIONS } from "@/shared/http/api-route-helpers";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { ClarifyRequestSchema } from "@/shared/validation/clarify-schemas";

/** Handles `POST /api/clarify` for grounded follow-up Q&A over a compiled action plan. */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const services = getRuntimeServices();
    const payload = await parseGuardedJsonBody(request, services.limiter, ClarifyRequestSchema);

    const sanitized = sanitizeCitizenInput(payload.question);
    if (sanitized.injectionFlagged) {
      redactingLogger.warn("Clarify question injection patterns neutralized", {
        patterns: sanitized.matchedPatterns.join(","),
      });
    }

    const result = await services.clarifier.clarify({
      plan: payload.plan,
      sanitizedQuestion: sanitized.sanitizedText,
      history: payload.history,
    });
    return jsonWithCors(request, result, 200);
  } catch (error) {
    return handleRouteError(error, "Unhandled clarify route failure", "Unable to process clarification.", request);
  }
}
