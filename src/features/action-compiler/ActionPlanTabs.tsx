"use client";

import { FileCheck2, Languages, MessageSquare, ShieldCheck, Volume2, VolumeX } from "lucide-react";
import type { JSX } from "react";
import type { CompiledAdhikarPlan, ResponsePosture, UrgencyTier } from "@/domain/models/adhikar-types";
import { getResponseStrategyOptions } from "@/domain/policies/response-strategy-matrix";
import type { ActionPlanLanguage, BilingualLabels } from "@/features/action-compiler/bilingual-presenter";

export type SectionTab = "plan" | "chatbot" | "ledger";

const URGENCY_ACCENT: Record<UrgencyTier, string> = {
  CRITICAL: "border-l-4 border-l-rose-500",
  HIGH: "border-l-4 border-l-[#ea580c]",
  MODERATE: "border-l-4 border-l-emerald-400",
  LOW: "border-l-4 border-l-emerald-400",
  UNKNOWN: "border-l-4 border-l-emerald-400",
};

interface StatusBannerProps {
  readonly plan: CompiledAdhikarPlan;
  readonly cached: boolean;
  readonly piiTokenCount?: number | undefined;
  readonly lang: ActionPlanLanguage;
  readonly labels: BilingualLabels;
  readonly speaking: boolean;
  readonly onToggleLang: () => void;
  readonly onToggleSpeech: () => void;
  readonly onOpenExport: () => void;
}

function PiiShieldBadge({ count }: { readonly count?: number | undefined }) {
  if (!count || count <= 0) return null;
  return (
    <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Zero-Knowledge PII Shield Active ({count})
    </p>
  );
}

export function StatusBanner(props: StatusBannerProps): JSX.Element {
  const { plan, cached, lang, labels, speaking } = props;
  const deadlineText = plan.deadlineSummary.computedDeadlineIso
    ? `Action deadline: ${plan.deadlineSummary.computedDeadlineIso} (${plan.deadlineSummary.daysRemaining} days)`
    : "Action deadline pending exact date verification.";
  return (
    <div role="status" aria-live="assertive" className={`no-print flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6 ${URGENCY_ACCENT[plan.urgency]}`}>
      <div>
        <p className="font-mono-code flex flex-wrap items-center gap-2 font-bold">
          {plan.extractorMode === "GEMINI_LIVE" ? <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" /> : null}
          <span>{labels.urgencyLabel} · Mode: {plan.extractorMode}{cached ? " · SHA-256 Cache Hit" : ""}</span>
        </p>
        <PiiShieldBadge count={props.piiTokenCount} />
        <p className="mt-1 text-[1.2rem] font-bold">{deadlineText}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={props.onToggleLang} aria-pressed={lang === "hi"} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-semibold hover:border-[var(--accent-warm)]">
          <Languages className="h-4 w-4" aria-hidden="true" />
          {lang === "hi" ? "English" : "हिंदी / Bilingual"}
        </button>
        <button type="button" onClick={props.onToggleSpeech} aria-pressed={speaking} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-semibold hover:border-[var(--accent-warm)]">
          {speaking ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
          {speaking ? labels.stopReadout : labels.readAloud}
        </button>
        <button type="button" onClick={props.onOpenExport} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[var(--cta-bg)] px-[18px] py-[12px] text-[0.98rem] font-bold text-[var(--cta-text)] hover:bg-[var(--cta-hover)]">
          <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          {labels.reviewExport}
        </button>
      </div>
    </div>
  );
}

export function SectionTabsBar({ activeTab, onSelect }: { readonly activeTab: SectionTab; readonly onSelect: (t: SectionTab) => void }): JSX.Element {
  const tabs: ReadonlyArray<{ readonly id: SectionTab; readonly label: string; readonly hasChatIcon?: boolean }> = [
    { id: "plan", label: "Action Plan & Checklist" },
    { id: "chatbot", label: "Grounded Chatbot", hasChatIcon: true },
    { id: "ledger", label: "Verification Ledger" },
  ];
  return (
    <div role="tablist" aria-label="Action plan sections" className="no-print flex flex-wrap gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onSelect(tab.id)}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[0.95rem] font-bold transition ${
            activeTab === tab.id ? "bg-[var(--cta-bg)] text-[var(--cta-text)]" : "bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border hover:border-[var(--accent-terracotta)]"
          }`}
        >
          {tab.hasChatIcon ? <MessageSquare className="h-4 w-4" aria-hidden="true" /> : null}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

export function PostureSelectorBar(props: {
  readonly plan: CompiledAdhikarPlan;
  readonly onSelectPosture?: ((posture: ResponsePosture) => void) | undefined;
}): JSX.Element | null {
  if (!props.onSelectPosture) return null;
  const active = props.plan.responsePosture ?? "contest";
  const options = getResponseStrategyOptions(props.plan);
  return (
    <div role="group" aria-label="Response posture strategy" className="no-print grid gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 md:grid-cols-3">
      {options.map((opt) => (
        <button
          key={opt.posture}
          type="button"
          aria-pressed={active === opt.posture}
          onClick={() => props.onSelectPosture?.(opt.posture)}
          className={`rounded-lg border p-2.5 text-left transition ${active === opt.posture ? "border-[var(--accent-terracotta)] bg-[var(--bg-elevated)]" : "border-[var(--border-subtle)] hover:border-[var(--accent-warm)]"}`}
        >
          <span className="block text-xs font-bold">{opt.title}</span>
          <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">{opt.riskTradeoff}</span>
        </button>
      ))}
    </div>
  );
}
