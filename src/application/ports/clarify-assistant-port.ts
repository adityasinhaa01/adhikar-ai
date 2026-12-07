import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import type { ClarifyHistoryTurn, ClarifyResponseOutput } from "@/shared/validation/clarify-schemas";

/** Input payload for the grounded clarification assistant port. */
export interface ClarifyAssistantInput {
  readonly plan: CompiledAdhikarPlan;
  readonly sanitizedQuestion: string;
  readonly history: readonly ClarifyHistoryTurn[];
}

/** Application port for answering citizen follow-up questions grounded in a compiled plan. */
export interface ClarifyAssistantPort {
  clarify(input: ClarifyAssistantInput): Promise<ClarifyResponseOutput>;
}
