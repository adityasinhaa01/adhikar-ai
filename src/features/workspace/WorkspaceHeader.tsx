"use client";

import type { JSX } from "react";
import { Contrast, Moon, Scale, Sun } from "lucide-react";

interface WorkspaceHeaderProps {
  readonly colorMode: "light" | "dark";
  readonly highContrast: boolean;
  readonly onToggleColorMode: () => void;
  readonly onToggleContrast: () => void;
}

function ThemeControls(props: WorkspaceHeaderProps) {
  return (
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
  );
}

export function WorkspaceHeader(props: WorkspaceHeaderProps): JSX.Element {
  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4">
      <div className="workspace-shell flex flex-wrap items-center justify-center gap-3 md:justify-between">
        <div className="flex flex-col items-center gap-1.5 text-center md:flex-row md:gap-3 md:text-left">
          <Scale className="h-6 w-6 text-[var(--accent-terracotta)]" aria-hidden="true" />
          <h1 className="text-[1.65rem] leading-tight font-extrabold tracking-[-0.03em]">AdhikarAI</h1>
          <p className="text-sm text-[var(--text-muted)]">Statutory Notice, Benefit Denial &amp; Civic Rights Action Compiler</p>
        </div>
        <ThemeControls {...props} />
      </div>
    </header>
  );
}
