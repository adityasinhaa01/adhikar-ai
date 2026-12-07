import { NextResponse } from "next/server";
import { sanitizeCitizenInput } from "@/domain/sanitization/input-sanitizer";
import { getRuntimeServices } from "@/infrastructure/composition/service-factory";
import {
  handleRouteError,
  parseGuardedJsonBody,
} from "@/shared/http/api-route-helpers";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { ClarifyRequestSchema } from "@/shared/validation/clarify-schemas";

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
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleRouteError(error, "Unhandled clarify route failure", "Unable to process clarification.");
  }
}
