import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import type { ClarifyHistoryTurn, ClarifyResponseOutput } from "@/shared/validation/clarify-schemas";

export interface ClarifyAssistantInput {
  readonly plan: CompiledAdhikarPlan;
  readonly sanitizedQuestion: string;
  readonly history: readonly ClarifyHistoryTurn[];
}

export interface ClarifyAssistantPort {
  clarify(input: ClarifyAssistantInput): Promise<ClarifyResponseOutput>;
}
