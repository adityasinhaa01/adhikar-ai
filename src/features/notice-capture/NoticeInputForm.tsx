"use client";

import type { FormEvent, JSX } from "react";
import { ShieldCheck } from "lucide-react";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";
import { AttachmentDropzone } from "@/features/notice-capture/AttachmentDropzone";
import { getDemoScenarios, type DemoScenario } from "@/features/notice-capture/demo-scenarios";
import { VoiceDictationControl } from "@/features/notice-capture/VoiceDictationControl";

interface NoticeInputFormProps {
  readonly citizenText: string;
  readonly locationContext: string;
  readonly attachments: readonly AttachmentInput[];
  readonly loading: boolean;
  readonly onChangeText: (value: string) => void;
  readonly onChangeLocation: (value: string) => void;
  readonly onAddAttachments: (items: readonly AttachmentInput[]) => void;
  readonly onRemoveAttachment: (index: number) => void;
  readonly onSelectScenario: (scenario: DemoScenario) => void;
  readonly onSubmit: () => void;
}

function ScenarioPicker({ onSelect }: { readonly onSelect: (scenario: DemoScenario) => void }) {
  const scenarios = getDemoScenarios();
  return (
    <div className="space-y-2.5">
      <p className="text-[1.2rem] font-bold">Quick Load Scenarios</p>
      <div className="flex flex-wrap gap-2">
        {scenarios.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelect(scenario)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-left text-xs font-semibold transition hover:border-[var(--accent-terracotta)]"
          >
            <span className="font-mono-code rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--accent-warm)]">
              {scenario.badge}
            </span>
            <span>{scenario.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function NoticeTextFields(props: {
  readonly citizenText: string;
  readonly locationContext: string;
  readonly onChangeText: (value: string) => void;
  readonly onChangeLocation: (value: string) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="citizen-notice-text" className="text-base font-semibold">Notice Text or Citizen Description</label>
          <VoiceDictationControl onTranscript={(spoken) => props.onChangeText(props.citizenText ? `${props.citizenText}\n${spoken}` : spoken)} />
        </div>
        <textarea id="citizen-notice-text" name="citizenText" rows={6} required minLength={10} value={props.citizenText} onChange={(e) => props.onChangeText(e.target.value)} placeholder="Paste the notice text, dates, agency name, and what documents you have..." className="min-h-[165px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-base" />
      </div>
      <div className="space-y-2">
        <label htmlFor="citizen-location" className="block text-base font-semibold">Jurisdiction / Address (Optional, verified via US Census Geocoder)</label>
        <input id="citizen-location" name="locationContext" type="text" value={props.locationContext} onChange={(e) => props.onChangeLocation(e.target.value)} placeholder="e.g., 100 Congress Ave, Austin, TX 78701" className="min-h-[48px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] text-[0.98rem]" />
      </div>
    </>
  );
}

export function NoticeInputForm(props: NoticeInputFormProps): JSX.Element {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    props.onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6 shadow-[var(--shadow-card)]">
      <ScenarioPicker onSelect={props.onSelectScenario} />
      <NoticeTextFields citizenText={props.citizenText} locationContext={props.locationContext} onChangeText={props.onChangeText} onChangeLocation={props.onChangeLocation} />
      <AttachmentDropzone attachments={props.attachments} onAdd={props.onAddAttachments} onRemove={props.onRemoveAttachment} />
      <button
        type="submit"
        disabled={props.loading || props.citizenText.trim().length < 10}
        className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-[18px] py-[12px] text-[0.98rem] font-bold text-[var(--cta-text)] transition hover:bg-[var(--cta-hover)] disabled:opacity-50"
      >
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        {props.loading ? "Compiling Verified Action Plan..." : "Compile Statutory Action Plan"}
      </button>
    </form>
  );
}
