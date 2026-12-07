"use client";

import { useState, type JSX } from "react";
import { FileWarning, CheckCircle2 } from "lucide-react";
import type { DocumentGapSummary } from "@/domain/models/adhikar-types";

interface DocumentGapCardProps {
  readonly gap: DocumentGapSummary;
  readonly heading: string;
  readonly readinessPrefix: string;
}

function MissingChecklist(props: {
  readonly missingDocuments: readonly string[];
  readonly checkedDocs: ReadonlySet<string>;
  readonly onToggle: (doc: string) => void;
}) {
  if (props.missingDocuments.length === 0) {
    return <p className="text-xs opacity-80">None detected.</p>;
  }
  return (
    <ul className="mt-1 space-y-1.5">
      {props.missingDocuments.map((doc) => (
        <li key={doc}>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={props.checkedDocs.has(doc)}
              onChange={() => props.onToggle(doc)}
              className="mt-1 h-4 w-4"
            />
            <span className={props.checkedDocs.has(doc) ? "line-through opacity-75" : ""}>{doc}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function ReadinessProgressBar(props: {
  readonly readyCount: number;
  readonly totalCount: number;
  readonly readinessPrefix: string;
}) {
  const label = `${props.readyCount} of ${props.totalCount} ${props.readinessPrefix}`;
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold">{label}</p>
      <progress value={props.readyCount} max={Math.max(1, props.totalCount)} aria-label={label} className="h-2.5 w-full overflow-hidden rounded accent-[var(--accent-terracotta)]" />
    </div>
  );
}

function VerifiedPresentList({ items }: { readonly items: readonly string[] }) {
  if (items.length === 0) return <p className="text-xs opacity-80">None confirmed yet.</p>;
  return <ul className="mt-1 list-disc space-y-1 pl-5">{items.map((doc) => <li key={doc}>{doc}</li>)}</ul>;
}

export function DocumentGapCard({ gap, heading, readinessPrefix }: DocumentGapCardProps): JSX.Element {
  const [checkedDocs, setCheckedDocs] = useState<ReadonlySet<string>>(() => new Set());
  const totalCount = gap.requiredDocuments.length;
  const readyCount = Math.min(totalCount, gap.verifiedPresent.length + checkedDocs.size);

  function toggleDoc(doc: string): void {
    setCheckedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(doc)) next.delete(doc);
      else next.add(doc);
      return next;
    });
  }

  return (
    <section aria-labelledby="doc-gap-heading" className="space-y-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <h3 id="doc-gap-heading" className="text-[1.2rem] font-bold">{heading}</h3>
      <ReadinessProgressBar readyCount={readyCount} totalCount={totalCount} readinessPrefix={readinessPrefix} />
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase">
          <FileWarning className="h-3.5 w-3.5" aria-hidden="true" />
          Missing Required ({gap.missingDocuments.length})
        </p>
        <MissingChecklist missingDocuments={gap.missingDocuments} checkedDocs={checkedDocs} onToggle={toggleDoc} />
        <p className="flex items-center gap-1.5 pt-2 text-xs font-bold uppercase">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Verified Present ({gap.verifiedPresent.length})
        </p>
        <VerifiedPresentList items={gap.verifiedPresent} />
      </div>
    </section>
  );
}
