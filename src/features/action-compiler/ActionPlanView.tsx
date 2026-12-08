"use client";

import { useEffect, useState, type JSX } from "react";
import { ExternalLink } from "lucide-react";
import type { CompiledActionStep, CompiledAdhikarPlan, PlanMutationPatch, ResponsePosture } from "@/domain/models/adhikar-types";
import { PostureSelectorBar, SectionTabsBar, StatusBanner, type SectionTab } from "@/features/action-compiler/ActionPlanTabs";
import { AppealExportModal } from "@/features/action-compiler/AppealExportModal";
import { getBilingualLabels, type ActionPlanLanguage } from "@/features/action-compiler/bilingual-presenter";
import { ClarificationChatPanel } from "@/features/action-compiler/ClarificationChatPanel";
import { DeadlineCard } from "@/features/action-compiler/DeadlineCard";
import { DocumentGapCard } from "@/features/action-compiler/DocumentGapCard";
import { EpistemicLedger } from "@/features/action-compiler/EpistemicLedger";
import { speakActionPlan, stopSpeechReadout } from "@/features/action-compiler/speech-readout";

interface ActionPlanViewProps {
  readonly plan: CompiledAdhikarPlan;
  readonly cached: boolean;
  readonly piiVault?: Readonly<Record<string, string>> | undefined;
  readonly locationContext: string;
  readonly onRecompileWithDocument: (doc: string) => void;
  readonly onSelectPosture?: ((posture: ResponsePosture) => void) | undefined;
  readonly onApplyPlanPatch?: ((patch: PlanMutationPatch) => void) | undefined;
  readonly chatOpenSignal?: number;
}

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

function PlanTabBody(props: {
  readonly activeTab: SectionTab;
  readonly plan: CompiledAdhikarPlan;
  readonly locationContext: string;
  readonly labels: ReturnType<typeof getBilingualLabels>;
}) {
  const { activeTab, plan, locationContext, labels } = props;
  return (
    <div className={activeTab === "plan" ? "space-y-6" : "hidden"}>
      {plan.urgency === "CRITICAL" || plan.urgency === "HIGH" ? <LegalAidLocatorCard heading={labels.legalAidHeading} locationContext={locationContext} /> : null}
      <div className="grid gap-6 md:grid-cols-2">
        <DeadlineCard plan={plan} heading={labels.deadlineHeading} downloadLabel={labels.downloadIcs} />
        <DocumentGapCard gap={plan.documentGap} heading={labels.gapHeading} readinessPrefix={labels.readinessPrefix} />
      </div>
      <ActionStepsList actions={plan.actions} heading={labels.actionsHeading} />
    </div>
  );
}

export function ActionPlanView({ plan, cached, piiVault, locationContext, onRecompileWithDocument, onSelectPosture, onApplyPlanPatch, chatOpenSignal }: ActionPlanViewProps): JSX.Element {
  const [speaking, setSpeaking] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [lang, setLang] = useState<ActionPlanLanguage>("en");
  const [activeTab, setActiveTab] = useState<SectionTab>("plan");
  const labels = getBilingualLabels(lang, plan.urgency);
  const piiTokenCount = piiVault ? Object.keys(piiVault).length : 0;

  useEffect(() => () => stopSpeechReadout(), []);
  useEffect(() => { if (chatOpenSignal && chatOpenSignal > 0) setActiveTab("chatbot"); }, [chatOpenSignal]);

  function handleSpeechToggle(): void {
    if (speaking) { stopSpeechReadout(); setSpeaking(false); return; }
    setSpeaking(true);
    speakActionPlan(plan, lang, () => setSpeaking(false));
  }

  return (
    <div className="space-y-5">
      <StatusBanner plan={plan} cached={cached} piiTokenCount={piiTokenCount} lang={lang} labels={labels} speaking={speaking} onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))} onToggleSpeech={handleSpeechToggle} onOpenExport={() => setExportOpen(true)} />
      <PostureSelectorBar plan={plan} onSelectPosture={onSelectPosture} />
      <SectionTabsBar activeTab={activeTab} onSelect={setActiveTab} />
      <PlanTabBody activeTab={activeTab} plan={plan} locationContext={locationContext} labels={labels} />
      <div className={activeTab === "chatbot" ? "space-y-4" : "hidden"}>
        <ClarificationChatPanel plan={plan} onRecompileWithDocument={onRecompileWithDocument} onApplyPlanPatch={onApplyPlanPatch} openSignal={chatOpenSignal} />
      </div>
      <div className={activeTab === "ledger" ? "space-y-4" : "hidden"}>
        <EpistemicLedger claims={plan.claims} heading={labels.ledgerHeading} defects={plan.proceduralDefects} groundingWarnings={plan.groundingWarnings} />
      </div>
      <p className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-4 text-sm text-[var(--text-muted)]">{plan.safetyDisclaimer}</p>
      <AppealExportModal isOpen={exportOpen} plan={plan} piiVault={piiVault} onClose={() => setExportOpen(false)} />
    </div>
  );
}
