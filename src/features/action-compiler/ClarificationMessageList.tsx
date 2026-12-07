"use client";

import type { FormEvent, JSX } from "react";
import { PlusCircle, Send } from "lucide-react";
import type { ClarifyHistoryTurn } from "@/shared/validation/clarify-schemas";

const QUICK_PROMPTS = [
  "Which document should I gather first?",
  "What if I miss the deadline?",
  "Summarize my legal rights in simple words",
] as const;

export interface ChatMessage extends ClarifyHistoryTurn {
  readonly suggestedDocumentToAdd?: string | null;
  readonly groundedCitations?: readonly string[];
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
              <button type="button" onClick={() => props.onAddDoc(msg.suggestedDocumentToAdd ?? "")} className="mt-2 inline-flex items-center gap-1.5 rounded border border-[var(--accent-terracotta)] px-2.5 py-1 text-xs font-bold hover:bg-[var(--bg-surface)]">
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

interface ChatDrawerBodyProps {
  readonly messages: readonly ChatMessage[];
  readonly question: string;
  readonly loading: boolean;
  readonly error: string | null;
  readonly onChangeQuestion: (val: string) => void;
  readonly onAsk: (text: string) => void;
  readonly onAddDoc: (doc: string) => void;
}

export function ChatDrawerBody(props: ChatDrawerBodyProps): JSX.Element {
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
