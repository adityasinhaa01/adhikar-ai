import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import {
  buildLocalizedSpeechText,
  type ActionPlanLanguage,
} from "@/features/action-compiler/bilingual-presenter";

function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && Boolean(window.speechSynthesis) && typeof SpeechSynthesisUtterance !== "undefined";
}

export function speakActionPlan(
  plan: CompiledAdhikarPlan,
  lang: ActionPlanLanguage,
  onEnd: () => void,
): void {
  if (!isSpeechSynthesisSupported()) {
    onEnd();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(buildLocalizedSpeechText(plan, lang));
  utterance.lang = lang === "hi" ? "hi-IN" : "en-US";
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeechReadout(): void {
  if (typeof window !== "undefined" && Boolean(window.speechSynthesis)) {
    window.speechSynthesis.cancel();
  }
}
