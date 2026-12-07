"use client";

import { ArrowDown, MessageSquare } from "lucide-react";

interface LandingOverviewProps {
  readonly onCompileNow: () => void;
  readonly onOpenChatbot: () => void;
}

function HeroLeftColumn({ onCompileNow, onOpenChatbot }: LandingOverviewProps) {
  return (
    <div className="flex flex-col items-center space-y-5 text-center md:items-start md:text-left">
      <p className="font-mono-code inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-bold text-[var(--accent-warm)]">
        <span className="h-2 w-2 rounded-full bg-[var(--accent-terracotta)]" aria-hidden="true" />
        STATUTORY NOTICE &amp; CIVIC RIGHTS COMPILER
      </p>
      <h2 className="text-[clamp(1.85rem,3.4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
        <span className="block text-[var(--text-primary)]">Turn Any Government Notice</span>
        <span className="block font-serif italic text-[var(--accent-terracotta)]">into a verified legal appeal.</span>
      </h2>
      <p className="max-w-2xl text-[1.05rem] text-[var(--text-muted)]">
        Upload benefit denials, utility shutoff letters, or agency notices to compute holiday-adjusted deadlines, missing records, bilingual audio, and grounded chatbot answers.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
        <button type="button" onClick={onCompileNow} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--cta-bg)] px-6 py-3 text-[0.98rem] font-bold text-[var(--cta-text)] transition hover:bg-[var(--cta-hover)]">
          <span>Compile Your Notice Now</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onOpenChatbot} className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3 text-[0.98rem] font-bold text-[var(--text-primary)] transition hover:border-[var(--accent-terracotta)]">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-terracotta)]" aria-hidden="true" />
          <MessageSquare className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
          <span>Open Civic Rights Chatbot</span>
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-4 pt-1 text-sm font-semibold text-[var(--text-muted)] md:justify-start">
        <span>⚡ Federal Register Verified</span>
        <span>📅 Holiday-Adjusted Cutoffs</span>
        <span>💬 Grounded AI Chatbot</span>
      </div>
    </div>
  );
}

function HeroShowcaseCard() {
  return (
    <div aria-hidden="true" className="relative hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:block">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-code rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-bold">GEMINI 3.5 FLASH-LITE</span>
        <span className="font-mono-code rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-warm)]">WCAG 2.2 AA</span>
      </div>
      <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <p className="font-mono-code text-xs font-bold text-[var(--accent-warm)]">7 C.F.R. § 273.15 · Verified</p>
        <p className="text-lg font-extrabold">Deadline: 10 Business Days</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"><span className="block text-xs text-[var(--text-muted)]">Appeal Packet</span><span className="font-bold">Ready</span></div>
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"><span className="block text-xs text-[var(--text-muted)]">Evidence Gaps</span><span className="font-bold">1 Missing</span></div>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <span className="font-mono-code rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-bold">HI / EN AUDIO</span>
      </div>
    </div>
  );
}

export function LandingOverview({ onCompileNow, onOpenChatbot }: LandingOverviewProps) {
  return (
    <section aria-label="AdhikarAI Overview" className="no-print border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-[34px]">
      <div className="workspace-shell hero-grid">
        <HeroLeftColumn onCompileNow={onCompileNow} onOpenChatbot={onOpenChatbot} />
        <HeroShowcaseCard />
      </div>
    </section>
  );
}
