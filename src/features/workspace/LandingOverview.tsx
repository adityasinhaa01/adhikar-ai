"use client";

import type { JSX } from "react";
import { ArrowDown, MessageSquare } from "lucide-react";
import { HeroEditorialArt } from "@/features/workspace/HeroEditorialArt";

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

export function LandingOverview({ onCompileNow, onOpenChatbot }: LandingOverviewProps): JSX.Element {
  return (
    <section aria-label="AdhikarAI Overview" className="no-print border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-[34px]">
      <div className="workspace-shell hero-grid">
        <HeroLeftColumn onCompileNow={onCompileNow} onOpenChatbot={onOpenChatbot} />
        <HeroEditorialArt />
      </div>
    </section>
  );
}
