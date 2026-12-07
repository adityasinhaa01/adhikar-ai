"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, ChevronUp, MessageSquare, PlusCircle, Send, Sparkles } from "lucide-react";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import type { ClarifyHistoryTurn } from "@/shared/validation/clarify-schemas";
import { postClarifyRequest } from "@/features/workspace/compile-api-client";

const QUICK_PROMPTS = [
  "Which document should I gather first?",
  "What if I miss the deadline?",
  "Summarize my legal rights in simple words",
] as const;

interface ChatMessage extends ClarifyHistoryTurn {
  readonly suggestedDocumentToAdd?: string | null;
  readonly groundedCitations?: readonly string[];
}

interface ClarificationChatPanelProps {
  readonly plan: CompiledAdhikarPlan | null;
  readonly onRecompileWithDocument: (doc: string) => void;
  readonly onQuickStartDemo?: (() => void) | undefined;
  readonly openSignal?: number | undefined;
}

function ChatMessageList(props: { readonly messages: readonly ChatMessage[]; readonly onAddDoc: (doc: string) => void }) {
  return (
    <div role="log" aria-live="polite" aria-label="Clarification conversation" className="max-h-64 space-y-2 overflow-y-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
      {props.messages.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">Ask a question grounded in your compiled notice and statutory records.</p>
      ) : (
        props.messages.map((msg, idx) => (
          <div key={idx} className={`rounded border p-2.5 text-sm ${msg.role === "user" ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)]" : "border-[var(--border-subtle)]"}`}>
            <p className="text-xs font-bold text-[var(--text-muted)]">{msg.role === "user" ? "You" : "Grounded Assistant"}</p>
            <p className="mt-1">{msg.text}</p>
            {msg.groundedCitations && msg.groundedCitations.length > 0 ? (
              <p className="font-mono-code mt-1 text-xs text-[var(--text-muted)]">Sources: {msg.groundedCitations.join(", ")}</p>
            ) : null}
            {msg.suggestedDocumentToAdd ? (
              <button type="button" onClick={() => props.onAddDoc(msg.suggestedDocumentToAdd!)} className="mt-2 inline-flex items-center gap-1.5 rounded border border-[var(--accent-terracotta)] px-2.5 py-1 text-xs font-bold hover:bg-[var(--bg-surface)]">
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Add to My Gathered Documents &amp; Re-Compile
              </button>
            ) : null}
          </div>
        ))
      )}
    </div>
  );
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

function ChatDrawerBody(props: {
  readonly messages: readonly ChatMessage[];
  readonly question: string;
  readonly loading: boolean;
  readonly error: string | null;
  readonly onChangeQuestion: (val: string) => void;
  readonly onAsk: (text: string) => void;
  readonly onAddDoc: (doc: string) => void;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    props.onAsk(props.question);
  }
  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((chip) => (
          <button key={chip} type="button" onClick={() => props.onAsk(chip)} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-semibold hover:border-[var(--accent-terracotta)]">
            {chip}
          </button>
        ))}
      </div>
      <ChatMessageList messages={props.messages} onAddDoc={props.onAddDoc} />
      {props.error ? <p role="alert" className="text-sm font-semibold text-[var(--error-text)]">{props.error}</p> : null}
      <form onSubmit={handleSubmit} className="flex gap-2.5">
        <label htmlFor="clarify-question-input" className="sr-only">Ask a question about your compiled plan</label>
        <input id="clarify-question-input" type="text" value={props.question} onChange={(e) => props.onChangeQuestion(e.target.value)} placeholder="Ask about deadlines, missing records, or appeal rights..." className="min-h-[48px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem]" />
        <button type="submit" disabled={props.loading || props.question.trim().length < 3} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[var(--cta-bg)] px-[18px] py-[12px] text-[0.98rem] font-bold text-[var(--cta-text)] hover:bg-[var(--cta-hover)] disabled:opacity-50">
          <Send className="h-4 w-4" aria-hidden="true" />
          Ask
        </button>
      </form>
    </div>
  );
}

export function ClarificationChatPanel({ plan, onRecompileWithDocument, onQuickStartDemo, openSignal }: ClarificationChatPanelProps) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);

  useEffect(() => { if (openSignal && openSignal > 0) setOpen(true); }, [openSignal]);
  if (!plan) return <PreCompileChatbotCard onQuickStartDemo={onQuickStartDemo} />;

  async function askQuestion(text: string): Promise<void> {
    const trimmed = text.trim();
    if (!plan || trimmed.length < 3 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await postClarifyRequest({ plan, question: trimmed, history: messages.map((m) => ({ role: m.role, text: m.text })) });
      setMessages((prev) => [...prev, { role: "user", text: trimmed }, { role: "assistant", text: res.answer, suggestedDocumentToAdd: res.suggestedDocumentToAdd, groundedCitations: res.groundedCitations }]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to clarify right now.");
    } finally { setLoading(false); }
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
      {open ? <ChatDrawerBody messages={messages} question={question} loading={loading} error={error} onChangeQuestion={setQuestion} onAsk={(t) => void askQuestion(t)} onAddDoc={onRecompileWithDocument} /> : null}
    </section>
  );
}
