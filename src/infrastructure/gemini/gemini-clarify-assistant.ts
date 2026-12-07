import { GoogleGenAI } from "@google/genai";
import type { ClarifyAssistantInput, ClarifyAssistantPort } from "@/application/ports/clarify-assistant-port";
import {
  buildOfflineClarification,
  CLARIFY_RESPONSE_SCHEMA,
  CLARIFY_SYSTEM_INSTRUCTION,
} from "@/infrastructure/gemini/clarify-prompt-helpers";
import { redactingLogger } from "@/shared/utilities/redacting-logger";
import { ClarifyResponseSchema, type ClarifyResponseOutput } from "@/shared/validation/clarify-schemas";

/** Grounded follow-up Q&A assistant backed by Gemini 3.5 Flash-Lite with deterministic fallback. */
export class GeminiClarifyAssistant implements ClarifyAssistantPort {
  private readonly apiKey?: string | undefined;
  private readonly model: string;

  public constructor(config: { readonly apiKey?: string | undefined; readonly model: string }) {
    this.apiKey = config.apiKey;
    this.model = config.model;
  }

  public async clarify(input: ClarifyAssistantInput): Promise<ClarifyResponseOutput> {
    if (!this.apiKey) {
      return buildOfflineClarification(input.plan, input.sanitizedQuestion);
    }

    try {
      const ai = new GoogleGenAI({ apiKey: this.apiKey });
      const prompt = [
        `CompiledAdhikarPlan JSON:\n${JSON.stringify(input.plan)}`,
        `Conversation History:\n${JSON.stringify(input.history)}`,
        `<untrusted_citizen_question>\n${input.sanitizedQuestion}\n</untrusted_citizen_question>`,
      ].join("\n\n");

      const response = await ai.models.generateContent({
        model: this.model,
        contents: [{ text: prompt }],
        config: {
          systemInstruction: CLARIFY_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: CLARIFY_RESPONSE_SCHEMA,
          temperature: 0.1,
        },
      });

      if (!response.text) throw new Error("Empty clarify response from Gemini API");
      return ClarifyResponseSchema.parse(JSON.parse(response.text));
    } catch (error) {
      redactingLogger.warn("Gemini clarify failed; using offline grounded responder", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return buildOfflineClarification(input.plan, input.sanitizedQuestion);
    }
  }
}
