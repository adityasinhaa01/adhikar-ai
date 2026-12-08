"use client";

import { useState } from "react";
import type { CompiledAdhikarPlan, PlanMutationPatch, ResponsePosture } from "@/domain/models/adhikar-types";
import { applyClarificationPatch } from "@/domain/policies/clarification-patcher";
import { switchResponsePosture } from "@/domain/policies/response-strategy-matrix";
import { tokenizeClientPii } from "@/domain/sanitization/client-pii-vault";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";
import type { DemoScenario } from "@/features/notice-capture/demo-scenarios";
import { postCompileRequest } from "@/features/workspace/compile-api-client";

interface AdhikarController {
  readonly citizenText: string;
  readonly locationContext: string;
  readonly attachments: readonly AttachmentInput[];
  readonly loading: boolean;
  readonly error: string | null;
  readonly plan: CompiledAdhikarPlan | null;
  readonly piiVault: Readonly<Record<string, string>>;
  readonly cached: boolean;
  readonly colorMode: "light" | "dark";
  readonly highContrast: boolean;
  readonly setCitizenText: (text: string) => void;
  readonly setLocationContext: (loc: string) => void;
  readonly submitNotice: () => Promise<void>;
  readonly recompileWithDocument: (doc: string) => Promise<void>;
  readonly addAttachments: (items: readonly AttachmentInput[]) => void;
  readonly removeAttachment: (index: number) => void;
  readonly selectScenario: (s: DemoScenario) => void;
  readonly selectPosture: (posture: ResponsePosture) => void;
  readonly applyPlanPatch: (patch: PlanMutationPatch) => void;
  readonly toggleColorMode: () => void;
  readonly toggleHighContrast: () => void;
}

export function useAdhikarController(): AdhikarController {
  const [citizenText, setCitizenText] = useState("");
  const [locationContext, setLocationContext] = useState("");
  const [attachments, setAttachments] = useState<readonly AttachmentInput[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<CompiledAdhikarPlan | null>(null);
  const [piiVault, setPiiVault] = useState<Readonly<Record<string, string>>>({});
  const [cached, setCached] = useState(false);
  const [colorMode, setColorMode] = useState<"light" | "dark">("light");
  const [highContrast, setHighContrast] = useState(false);

  async function runCompile(textToCompile: string): Promise<void> {
    setLoading(true); setError(null);
    try {
      const { sanitizedText, vault } = tokenizeClientPii(textToCompile);
      setPiiVault(vault);
      const result = await postCompileRequest({ citizenText: sanitizedText, locationContext, attachments });
      setPlan(result.plan); setCached(result.cached);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to compile action plan."); } finally { setLoading(false); }
  }

  return {
    citizenText, locationContext, attachments, loading, error, plan, piiVault, cached, colorMode, highContrast,
    setCitizenText, setLocationContext,
    submitNotice: () => runCompile(citizenText),
    recompileWithDocument: (doc: string) => { const u = `${citizenText}\nAttached: ${doc}.`; setCitizenText(u); return runCompile(u); },
    addAttachments: (items: readonly AttachmentInput[]) => setAttachments((prev) => [...prev, ...items].slice(0, 3)),
    removeAttachment: (index: number) => setAttachments((prev) => prev.filter((_, idx) => idx !== index)),
    selectScenario: (s: DemoScenario) => { setCitizenText(s.citizenText); setLocationContext(s.locationContext); setError(null); },
    selectPosture: (posture: ResponsePosture) => setPlan((prev) => (prev ? switchResponsePosture(prev, posture) : prev)),
    applyPlanPatch: (patch: PlanMutationPatch) => setPlan((prev) => (prev ? applyClarificationPatch(prev, patch) : prev)),
    toggleColorMode: () => setColorMode((prev) => (prev === "light" ? "dark" : "light")),
    toggleHighContrast: () => setHighContrast((prev) => !prev),
  };
}
