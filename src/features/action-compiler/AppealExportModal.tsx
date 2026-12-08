"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Download, Printer, X } from "lucide-react";
import type { CompiledAdhikarPlan } from "@/domain/models/adhikar-types";
import { rehydrateClientPii } from "@/domain/sanitization/client-pii-vault";

interface AppealExportModalProps {
  readonly isOpen: boolean;
  readonly plan: CompiledAdhikarPlan;
  readonly piiVault?: Readonly<Record<string, string>> | undefined;
  readonly onClose: () => void;
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function ExportActions(props: {
  readonly confirmed: boolean;
  readonly plan: CompiledAdhikarPlan;
  readonly rehydratedDraft: string;
}) {
  return (
    <div className="no-print flex flex-wrap justify-end gap-2">
      <button type="button" disabled={!props.confirmed} onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded border border-current px-3 py-2 text-xs font-bold disabled:opacity-40">
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        Print Official Packet
      </button>
      <button type="button" disabled={!props.confirmed} onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded border border-current px-3 py-2 text-xs font-bold disabled:opacity-40">
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        Print Formal Letter
      </button>
      <button type="button" disabled={!props.confirmed} onClick={() => triggerDownload(`appeal-${props.plan.planId}.txt`, props.rehydratedDraft, "text/plain")} className="inline-flex items-center gap-1.5 rounded border border-current px-3 py-2 text-xs font-bold disabled:opacity-40">
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Download Appeal (.txt)
      </button>
      <button type="button" disabled={!props.confirmed} onClick={() => triggerDownload(`adhikar-packet-${props.plan.planId}.json`, JSON.stringify({ ...props.plan, formalAppealDraft: props.rehydratedDraft }, null, 2), "application/json")} className="inline-flex items-center gap-1.5 rounded border border-current px-3 py-2 text-xs font-bold disabled:opacity-40">
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Download Packet (.json)
      </button>
    </div>
  );
}

function ExportDialogHeader({ closeBtnRef, onClose }: { readonly closeBtnRef: React.RefObject<HTMLButtonElement | null>; readonly onClose: () => void }) {
  return (
    <div className="no-print flex items-center justify-between gap-2">
      <h2 id="export-modal-title" className="text-base font-bold">Human Verification &amp; Appeal Export Gate</h2>
      <button ref={closeBtnRef} type="button" onClick={onClose} aria-label="Close export modal" className="rounded border border-current/40 p-1 hover:bg-current/10">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function AppealExportModal({ isOpen, plan, piiVault, onClose }: AppealExportModalProps): JSX.Element | null {
  const [confirmed, setConfirmed] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const rehydratedDraft = piiVault ? rehydrateClientPii(plan.formalAppealDraft, piiVault) : plan.formalAppealDraft;

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="export-modal-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="print-appeal-packet printable-appeal-sheet w-full max-w-2xl space-y-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6 text-[var(--text-primary)]">
        <ExportDialogHeader closeBtnRef={closeBtnRef} onClose={onClose} />
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded border border-current/25 p-3 text-xs">{rehydratedDraft}</pre>
        <label className="no-print flex items-start gap-2 text-sm">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 h-4 w-4" />
          <span>I have verified all dates, issuing authority details, and missing-document reservations before exporting.</span>
        </label>
        <ExportActions confirmed={confirmed} plan={plan} rehydratedDraft={rehydratedDraft} />
      </div>
    </div>
  );
}
