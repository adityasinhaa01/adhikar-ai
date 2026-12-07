import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import type {
  ClarifyHistoryTurn,
  ClarifyResponseOutput,
} from "@/shared/validation/clarify-schemas";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";

interface CompileApiResponse {
  readonly plan: CompiledAdhikarPlan;
  readonly cached: boolean;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    const errObj = data as { error?: { message?: string } };
    throw new Error(errObj.error?.message ?? `Request failed with status ${response.status}`);
  }
  return data as T;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

export function postCompileRequest(payload: {
  readonly citizenText: string;
  readonly locationContext: string;
  readonly attachments: readonly AttachmentInput[];
}): Promise<CompileApiResponse> {
  return postJson<CompileApiResponse>(`${API_BASE}/api/compile`, {
    citizenText: payload.citizenText,
    locationContext: payload.locationContext.trim() || undefined,
    attachments: payload.attachments,
  });
}

export function postClarifyRequest(payload: {
  readonly plan: CompiledAdhikarPlan;
  readonly question: string;
  readonly history: readonly ClarifyHistoryTurn[];
}): Promise<ClarifyResponseOutput> {
  return postJson<ClarifyResponseOutput>(`${API_BASE}/api/clarify`, payload);
}
