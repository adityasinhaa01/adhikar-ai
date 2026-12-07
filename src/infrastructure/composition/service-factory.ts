import type { ClarifyAssistantPort } from "@/application/ports/clarify-assistant-port";
import type { NoticeExtractorPort } from "@/application/ports/notice-extractor-port";
import type { StatutoryVerifierPort } from "@/application/ports/statutory-verifier-port";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import { getEnv } from "@/shared/configuration/env";
import { GeminiClarifyAssistant } from "@/infrastructure/gemini/gemini-clarify-assistant";
import { GeminiNoticeExtractor } from "@/infrastructure/gemini/gemini-notice-extractor";
import { Sha256TtlCache } from "@/infrastructure/security/sha256-cache";
import { SlidingWindowLimiter } from "@/infrastructure/security/sliding-window-limiter";
import { CompositeStatutoryVerifier } from "@/infrastructure/verifiers/composite-statutory-verifier";

interface RuntimeServices {
  readonly limiter: SlidingWindowLimiter;
  readonly cache: Sha256TtlCache<CompiledAdhikarPlan>;
  readonly extractor: NoticeExtractorPort;
  readonly verifier: StatutoryVerifierPort;
  readonly clarifier: ClarifyAssistantPort;
}

let cachedServices: RuntimeServices | null = null;

/** Returns the lazily initialized runtime service container (extractor, verifier, limiter, cache, clarifier). */
export function getRuntimeServices(): RuntimeServices {
  if (cachedServices) return cachedServices;
  const env = getEnv();
  cachedServices = {
    limiter: new SlidingWindowLimiter(env.RATE_LIMIT_MAX_REQUESTS, env.RATE_LIMIT_WINDOW_MS),
    cache: new Sha256TtlCache<CompiledAdhikarPlan>(env.CACHE_MAX_ENTRIES, env.CACHE_TTL_MS),
    extractor: new GeminiNoticeExtractor({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }),
    verifier: new CompositeStatutoryVerifier(),
    clarifier: new GeminiClarifyAssistant({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }),
  };
  return cachedServices;
}

/** Clears the cached runtime service container so tests can reinitialize with fresh mocks/env. */
export function resetRuntimeServicesForTest(): void {
  cachedServices = null;
}
