import { NextResponse } from "next/server";
import { getEnv } from "@/shared/configuration/env";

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
