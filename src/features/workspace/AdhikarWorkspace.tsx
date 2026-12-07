"use client";

import { useState } from "react";
import { Accessibility, Contrast, MessageSquare, Moon, Scale, Sun } from "lucide-react";
import { ActionPlanView } from "@/features/action-compiler/ActionPlanView";
import { ClarificationChatPanel } from "@/features/action-compiler/ClarificationChatPanel";
import { getDemoScenarios } from "@/features/notice-capture/demo-scenarios";
import { NoticeInputForm } from "@/features/notice-capture/NoticeInputForm";
import { LandingOverview } from "@/features/workspace/LandingOverview";
import { useAdhikarController } from "@/features/workspace/use-adhikar-controller";

function WorkspaceHeader(props: {
  readonly colorMode: "light" | "dark";
  readonly highContrast: boolean;
  readonly onToggleColorMode: () => void;
  readonly onToggleContrast: () => void;
}) {
  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4">
      <div className="workspace-shell flex flex-wrap items-center justify-center gap-3 md:justify-between">
        <div className="flex flex-col items-center gap-1.5 text-center md:flex-row md:gap-3 md:text-left">
          <Scale className="h-6 w-6 text-[var(--accent-terracotta)]" aria-hidden="true" />
          <div>
            <h1 className="text-[1.65rem] leading-tight font-extrabold tracking-[-0.03em]">AdhikarAI</h1>
            <p className="text-sm text-[var(--text-muted)]">Statutory Notice, Benefit Denial &amp; Civic Rights Action Compiler</p>
          </div>
        </div>
        <div className="hidden flex-wrap items-center gap-2.5 md:flex">
          <button type="button" onClick={props.onToggleColorMode} aria-label={props.colorMode === "dark" ? "Light Mode — Toggle Light or Dark Theme" : "Dark Mode — Toggle Light or Dark Theme"} aria-pressed={props.colorMode === "dark"} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[0.95rem] font-semibold transition hover:border-[var(--accent-terracotta)]">
            {props.colorMode === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            <span>{props.colorMode === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
          <button type="button" onClick={props.onToggleContrast} aria-pressed={props.highContrast} className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem] font-semibold transition hover:border-[var(--accent-terracotta)]">
            <Contrast className="h-4 w-4" aria-hidden="true" />
            {props.highContrast ? "Standard Theme" : "High-Contrast Theme"}
          </button>
        </div>
      </div>
    </header>
  );
}

function MobileA11yMenu(props: {
  readonly colorMode: "light" | "dark";
  readonly highContrast: boolean;
  readonly onToggleColorMode: () => void;
  readonly onToggleContrast: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pickTheme = (target: "light" | "dark") => {
    if (props.highContrast) props.onToggleContrast();
    if (props.colorMode !== target) props.onToggleColorMode();
    setOpen(false);
  };
  return (
    <div className="no-print fixed bottom-4 left-4 z-40 md:hidden">
      {open ? (
        <div role="region" aria-label="Accessibility theme options" className="mb-2 flex flex-col gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-lg">
          <button type="button" onClick={() => pickTheme("light")} className="min-h-[44px] rounded-lg px-3 py-1.5 text-left text-xs font-bold hover:bg-[var(--bg-elevated)]">Light Theme</button>
          <button type="button" onClick={() => pickTheme("dark")} className="min-h-[44px] rounded-lg px-3 py-1.5 text-left text-xs font-bold hover:bg-[var(--bg-elevated)]">Dark Theme</button>
          <button type="button" onClick={() => { props.onToggleContrast(); setOpen(false); }} className="min-h-[44px] rounded-lg px-3 py-1.5 text-left text-xs font-bold hover:bg-[var(--bg-elevated)]">High Contrast</button>
        </div>
      ) : null}
      <button type="button" onClick={() => setOpen((prev) => !prev)} aria-expanded={open} aria-label="Accessibility options" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 shadow-lg">
        <Accessibility className="h-5 w-5 text-[var(--accent-terracotta)]" aria-hidden="true" />
      </button>
    </div>
  );
}

function EmptyActionPlaceholder() {
  return (
    <div className="rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-7 text-center shadow-[var(--shadow-card)]">
      <p className="text-[1.2rem] font-bold">Ready to Compile Civic Rights Action Packet</p>
      <p className="mt-2 text-base text-[var(--text-muted)]">
        Load a synthetic demo scenario or paste your statutory notice on the left to compute verified deadlines, evidence gaps, and appeal steps.
      </p>
    </div>
  );
}

function scrollAndFocus(elementId: string, focusId: string): void {
  document.getElementById(elementId)?.scrollIntoView?.({ behavior: "smooth" });
  document.getElementById(focusId)?.focus();
}

export function AdhikarWorkspace() {
  const ctrl = useAdhikarController();
  const [chatOpenSignal, setChatOpenSignal] = useState(0);
  const theme = ctrl.highContrast ? "high-contrast" : ctrl.colorMode;

  function openChatbot(): void {
    setChatOpenSignal((n) => n + 1);
    scrollAndFocus("chatbot-panel-anchor", "clarify-question-input");
  }

  return (
    <div data-theme={theme} className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:border-2 focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold">Skip to main content</a>
      <WorkspaceHeader colorMode={ctrl.colorMode} highContrast={ctrl.highContrast} onToggleColorMode={ctrl.toggleColorMode} onToggleContrast={ctrl.toggleHighContrast} />
      <LandingOverview onCompileNow={() => scrollAndFocus("notice-intake-workspace", "citizen-notice-text")} onOpenChatbot={openChatbot} />
      <main id="main-content" className="workspace-shell workspace-grid py-7">
        <div id="notice-intake-workspace" className="space-y-4 lg:sticky lg:top-6">
          <NoticeInputForm citizenText={ctrl.citizenText} locationContext={ctrl.locationContext} attachments={ctrl.attachments} loading={ctrl.loading} onChangeText={ctrl.setCitizenText} onChangeLocation={ctrl.setLocationContext} onAddAttachments={ctrl.addAttachments} onRemoveAttachment={ctrl.removeAttachment} onSelectScenario={ctrl.selectScenario} onSubmit={ctrl.submitNotice} />
          {ctrl.error ? <div role="alert" className="rounded-[14px] border border-[var(--error-text)] bg-[var(--error-bg)] p-5 text-base font-semibold text-[var(--error-text)]">{ctrl.error}</div> : null}
        </div>
        <div className="space-y-6">
          {ctrl.plan ? (
            <ActionPlanView plan={ctrl.plan} cached={ctrl.cached} locationContext={ctrl.locationContext} onRecompileWithDocument={ctrl.recompileWithDocument} chatOpenSignal={chatOpenSignal} />
          ) : (
            <><EmptyActionPlaceholder /><ClarificationChatPanel plan={null} onRecompileWithDocument={ctrl.recompileWithDocument} onQuickStartDemo={() => ctrl.selectScenario(getDemoScenarios()[0]!)} openSignal={chatOpenSignal} /></>
          )}
        </div>
      </main>
      <MobileA11yMenu colorMode={ctrl.colorMode} highContrast={ctrl.highContrast} onToggleColorMode={ctrl.toggleColorMode} onToggleContrast={ctrl.toggleHighContrast} />
      <button type="button" onClick={openChatbot} aria-label="Open Civic Rights Chatbot" className="no-print fixed right-6 bottom-6 z-40 inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[var(--accent-terracotta)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-bold text-[var(--text-primary)] shadow-[var(--shadow-card)] transition hover:border-[var(--accent-warm)]">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
        <MessageSquare className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
        <span>Civic Rights Chatbot</span>
      </button>
      <footer className="border-t border-[var(--border-subtle)] px-4 py-5 text-center text-sm text-[var(--text-muted)]">AdhikarAI · WCAG 2.2 AA Accessible Civic Rights Action Compiler · Powered by @google/genai &amp; Public Statutory APIs</footer>
    </div>
  );
}
