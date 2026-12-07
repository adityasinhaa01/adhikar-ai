import { NextResponse } from "next/server";
import { getEnv } from "@/shared/configuration/env";

/** Handles `GET /api/health` returning live service readiness and Gemini configuration status. */
export async function GET(): Promise<NextResponse> {
  const env = getEnv();
  return NextResponse.json(
    {
      status: "ok",
      service: "adhikar-ai",
      model: env.GEMINI_MODEL,
      geminiConfigured: Boolean(env.GEMINI_API_KEY),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
