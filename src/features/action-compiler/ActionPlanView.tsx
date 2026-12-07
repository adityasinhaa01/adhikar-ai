"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileCheck2, Languages, MessageSquare, Volume2, VolumeX } from "lucide-react";
import type { CompiledActionStep, CompiledAdhikarPlan, UrgencyTier } from "@/domain/models/adhikar-types";
import { AppealExportModal } from "@/features/action-compiler/AppealExportModal";
import { getBilingualLabels, type ActionPlanLanguage, type BilingualLabels } from "@/features/action-compiler/bilingual-presenter";
import { ClarificationChatPanel } from "@/features/action-compiler/ClarificationChatPanel";
import { DeadlineCard } from "@/features/action-compiler/DeadlineCard";
import { DocumentGapCard } from "@/features/action-compiler/DocumentGapCard";
import { EpistemicLedger } from "@/features/action-compiler/EpistemicLedger";
import { speakActionPlan, stopSpeechReadout } from "@/features/action-compiler/speech-readout";

type SectionTab = "plan" | "chatbot" | "ledger";

interface ActionPlanViewProps {
  readonly plan: CompiledAdhikarPlan;
  readonly cached: boolean;
  readonly locationContext: string;
  readonly onRecompileWithDocument: (doc: string) => void;
  readonly chatOpenSignal?: number;
}

const URGENCY_ACCENT: Record<UrgencyTier, string> = {
  CRITICAL: "border-l-4 border-l-rose-500",
  HIGH: "border-l-4 border-l-[#ea580c]",
  MODERATE: "border-l-4 border-l-emerald-400",
  LOW: "border-l-4 border-l-emerald-400",
  UNKNOWN: "border-l-4 border-l-emerald-400",
};

function ActionStepsList(props: { readonly actions: readonly CompiledActionStep[]; readonly heading: string }) {
  return (
    <section aria-labelledby="actions-heading" className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <h3 id="actions-heading" className="text-[1.2rem] font-bold">{props.heading}</h3>
      <ol className="space-y-3">
        {props.actions.map((step) => (
          <li key={step.stepNumber} className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-base">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-terracotta)] text-sm font-bold text-[#181715]">{step.stepNumber}</span>
            <div>
              <p className="font-bold">{step.stepNumber}. {step.title}{step.requiresHumanSignOff ? " (Human Sign-Off Required)" : ""}</p>
              <p className="mt-1 text-[var(--text-muted)]">{step.instruction}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function LegalAidLocatorCard(props: { readonly heading: string; readonly locationContext: string }) {
  const lscUrl = `https://www.lsc.gov/about-lsc/what-legal-aid/get-legal-help${props.locationContext ? `?q=${encodeURIComponent(props.locationContext)}` : ""}`;
  return (
    <section aria-labelledby="legal-aid-heading" className="rounded-[14px] border border-[var(--accent-terracotta)] bg-[var(--bg-surface)] px-7 py-6">
      <h3 id="legal-aid-heading" className="text-[1.2rem] font-bold text-[var(--accent-warm)]">{props.heading}</h3>
      <p className="mt-1.5 text-base text-[var(--text-muted)]">
        Due to high/critical statutory urgency, connect with a federally funded free legal aid office{props.locationContext ? ` near ${props.locationContext}` : ""}.
      </p>
      <a href={lscUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-bold text-[var(--accent-warm)] transition hover:border-[var(--accent-terracotta)]">
        Find Free Legal Aid (LSC.gov)
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
}

function StatusBanner(props: {
  readonly plan: CompiledAdhikarPlan;
  readonly cached: boolean;
  readonly lang: ActionPlanLanguage;
  readonly labels: BilingualLabels;
  readonly speaking: boolean;
  readonly onToggleLang: () => void;
  readonly onToggleSpeech: () => void;
  readonly onOpenExport: () => void;
}) {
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

function SectionTabsBar({ activeTab, onSelect }: { readonly activeTab: SectionTab; readonly onSelect: (t: SectionTab) => void }) {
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

export function ActionPlanView({ plan, cached, locationContext, onRecompileWithDocument, chatOpenSignal }: ActionPlanViewProps) {
  const [speaking, setSpeaking] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [lang, setLang] = useState<ActionPlanLanguage>("en");
  const [activeTab, setActiveTab] = useState<SectionTab>("plan");
  const labels = getBilingualLabels(lang, plan.urgency);

  useEffect(() => () => stopSpeechReadout(), []);
  useEffect(() => { if (chatOpenSignal && chatOpenSignal > 0) setActiveTab("chatbot"); }, [chatOpenSignal]);

  function handleSpeechToggle(): void {
    if (speaking) { stopSpeechReadout(); setSpeaking(false); return; }
    setSpeaking(true);
    speakActionPlan(plan, lang, () => setSpeaking(false));
  }

  return (
    <div className="space-y-5">
      <StatusBanner plan={plan} cached={cached} lang={lang} labels={labels} speaking={speaking} onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))} onToggleSpeech={handleSpeechToggle} onOpenExport={() => setExportOpen(true)} />
      <SectionTabsBar activeTab={activeTab} onSelect={setActiveTab} />
      <div className={activeTab === "plan" ? "space-y-6" : "hidden"}>
        {plan.urgency === "CRITICAL" || plan.urgency === "HIGH" ? <LegalAidLocatorCard heading={labels.legalAidHeading} locationContext={locationContext} /> : null}
        <div className="grid gap-6 md:grid-cols-2">
          <DeadlineCard plan={plan} heading={labels.deadlineHeading} downloadLabel={labels.downloadIcs} />
          <DocumentGapCard gap={plan.documentGap} heading={labels.gapHeading} readinessPrefix={labels.readinessPrefix} />
        </div>
        <ActionStepsList actions={plan.actions} heading={labels.actionsHeading} />
      </div>
      <div className={activeTab === "chatbot" ? "space-y-4" : "hidden"}>
        <ClarificationChatPanel plan={plan} onRecompileWithDocument={onRecompileWithDocument} openSignal={chatOpenSignal} />
      </div>
      <div className={activeTab === "ledger" ? "space-y-4" : "hidden"}>
        <EpistemicLedger claims={plan.claims} heading={labels.ledgerHeading} />
      </div>
      <p className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-4 text-sm text-[var(--text-muted)]">{plan.safetyDisclaimer}</p>
      <AppealExportModal isOpen={exportOpen} plan={plan} onClose={() => setExportOpen(false)} />
    </div>
  );
}
