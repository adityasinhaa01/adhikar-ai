"use client";

import { useEffect, useState, type JSX } from "react";
import { ChevronDown, ChevronUp, MessageSquare, Sparkles } from "lucide-react";
import type { CompiledAdhikarPlan, PlanMutationPatch } from "@/domain/models/adhikar-types";
import { ChatDrawerBody, type ChatMessage } from "@/features/action-compiler/ClarificationMessageList";
import { postClarifyRequest } from "@/features/workspace/compile-api-client";

interface ClarificationChatPanelProps {
  readonly plan: CompiledAdhikarPlan | null;
  readonly onRecompileWithDocument: (doc: string) => void;
  readonly onApplyPlanPatch?: ((patch: PlanMutationPatch) => void) | undefined;
  readonly onQuickStartDemo?: (() => void) | undefined;
  readonly openSignal?: number | undefined;
}

function PreCompileChatbotCard({ onQuickStartDemo }: { readonly onQuickStartDemo?: (() => void) | undefined }) {
  return (
    <section id="chatbot-panel-anchor" aria-labelledby="clarify-precompile-heading" className="no-print space-y-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-5 w-5 text-[var(--accent-warm)]" aria-hidden="true" />
        <h3 id="clarify-precompile-heading" className="text-[1.2rem] font-bold">Grounded Civic Rights Chatbot</h3>
      </div>
      <p className="text-base text-[var(--text-muted)]">
        Compile a notice on the left to ask grounded questions about your statutory deadlines, missing records, and appeal rights—or launch an instant demo packet below.
      </p>
      {onQuickStartDemo ? (
        <button type="button" onClick={onQuickStartDemo} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--accent-terracotta)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-bold transition hover:border-[var(--accent-warm)]">
          <Sparkles className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
          Load Demo Notice &amp; Ask Assistant
        </button>
      ) : null}
    </section>
  );
}

export function ClarificationChatPanel({ plan, onRecompileWithDocument, onApplyPlanPatch, onQuickStartDemo, openSignal }: ClarificationChatPanelProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [planUpdated, setPlanUpdated] = useState(false);
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);

  useEffect(() => { if (openSignal && openSignal > 0) setOpen(true); }, [openSignal]);
  if (!plan) return <PreCompileChatbotCard onQuickStartDemo={onQuickStartDemo} />;

  async function askQuestion(text: string): Promise<void> {
    const trimmed = text.trim();
    if (!plan || trimmed.length < 3 || loading) return;
    setLoading(true); setError(null);
    try {
      const res = await postClarifyRequest({ plan, question: trimmed, history: messages.map((m) => ({ role: m.role, text: m.text })) });
      setMessages((prev) => [...prev, { role: "user", text: trimmed }, { role: "assistant", text: res.answer, suggestedDocumentToAdd: res.suggestedDocumentToAdd, groundedCitations: res.groundedCitations }]);
      if (res.planPatch && onApplyPlanPatch) { onApplyPlanPatch(res.planPatch); setPlanUpdated(true); }
      setQuestion("");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to clarify right now."); } finally { setLoading(false); }
  }

  return (
    <section id="chatbot-panel-anchor" aria-labelledby="clarify-heading" className="no-print rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <button type="button" onClick={() => setOpen((prev) => !prev)} aria-expanded={open} className="flex min-h-[48px] w-full items-center justify-between text-left">
        <span id="clarify-heading" className="inline-flex items-center gap-2 text-[1.2rem] font-bold">
          <MessageSquare className="h-5 w-5 text-[var(--accent-warm)]" aria-hidden="true" />
          Ask Grounded Clarification Assistant
        </span>
        {open ? <ChevronUp className="h-5 w-5" aria-hidden="true" /> : <ChevronDown className="h-5 w-5" aria-hidden="true" />}
      </button>
      {planUpdated ? <p role="status" className="mt-2 inline-block rounded-full border border-[var(--accent-terracotta)] bg-[var(--bg-elevated)] px-3 py-0.5 text-xs font-bold text-[var(--accent-warm)]">Plan updated from clarification</p> : null}
      {open ? <ChatDrawerBody messages={messages} question={question} loading={loading} error={error} onChangeQuestion={setQuestion} onAsk={(t) => void askQuestion(t)} onAddDoc={onRecompileWithDocument} /> : null}
    </section>
  );
}
