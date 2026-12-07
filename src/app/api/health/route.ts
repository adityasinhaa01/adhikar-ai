import { NextResponse } from "next/server";
import { getEnv } from "@/shared/configuration/env";
import { resolveRequestId } from "@/shared/http/api-route-helpers";

/** Handles `GET /api/health` returning live service readiness and Gemini configuration status. */
export async function GET(request: Request): Promise<NextResponse> {
  const env = getEnv();
  return NextResponse.json(
    {
      status: "ok",
      service: "adhikar-ai",
      model: env.GEMINI_MODEL,
      geminiConfigured: Boolean(env.GEMINI_API_KEY),
    },
    { status: 200, headers: { "Cache-Control": "no-store", "X-Request-Id": resolveRequestId(request) } },
  );
}
