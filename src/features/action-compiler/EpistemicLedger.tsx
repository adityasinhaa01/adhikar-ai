"use client";

import { useState, type JSX } from "react";
import type { EpistemicClaim, EvidenceOrigin, ProceduralDefect } from "@/domain/models/adhikar-types";

type FilterTab = "ALL" | "VERIFIED_STATUTE_API" | "DOCUMENT_EXTRACTED" | "MISSING_REQUIRED";

const TABS: ReadonlyArray<{ readonly id: FilterTab; readonly label: string }> = [
  { id: "ALL", label: "All Claims" },
  { id: "VERIFIED_STATUTE_API", label: "Verified Statutes" },
  { id: "DOCUMENT_EXTRACTED", label: "Document Extracted" },
  { id: "MISSING_REQUIRED", label: "Missing Required" },
];

function matchesTab(origin: EvidenceOrigin, tab: FilterTab): boolean {
  return tab === "ALL" || origin === tab;
}

function ClaimFilterTabs(props: {
  readonly activeTab: FilterTab;
  readonly onSelect: (tab: FilterTab) => void;
}) {
  return (
    <div role="tablist" aria-label="Filter claims by source" className="flex flex-wrap gap-1.5">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={props.activeTab === tab.id}
          onClick={() => props.onSelect(tab.id)}
          className={`rounded border px-2.5 py-1 text-xs font-semibold ${
            props.activeTab === tab.id ? "border-current bg-current/15" : "border-current/25 opacity-80"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function ClaimList({ claims }: { readonly claims: readonly EpistemicClaim[] }) {
  if (claims.length === 0) return <p className="text-base text-[var(--text-muted)]">No claims match this provenance filter.</p>;
  return (
    <ul className="space-y-2.5">
      {claims.map((claim) => (
        <li key={claim.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-base">
          <p className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-code rounded border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--accent-warm)]">{claim.origin}</span>
            <span className="font-mono-code text-[var(--text-muted)]">{claim.citation}</span>
          </p>
          <p className="mt-1.5">{claim.statement}</p>
        </li>
      ))}
    </ul>
  );
}

function DefectAlertBanner({ defects, warnings }: { readonly defects: readonly ProceduralDefect[]; readonly warnings: readonly string[] }) {
  if (defects.length === 0 && warnings.length === 0) return null;
  return (
    <div className="space-y-1.5 rounded-lg border border-[var(--accent-terracotta)] bg-[var(--bg-elevated)] p-3 text-sm">
      <p className="font-bold text-[var(--accent-warm)]">Procedural Audit &amp; Grounding ({defects.length} defects, {warnings.length} warnings)</p>
      {defects.map((d) => <p key={d.code} className="text-xs">• [{d.code}] {d.summary}</p>)}
      {warnings.map((w) => <p key={w} className="text-xs text-[var(--text-muted)]">⚠ {w}</p>)}
    </div>
  );
}

export function EpistemicLedger({
  claims,
  heading,
  defects = [],
  groundingWarnings = [],
}: {
  readonly claims: readonly EpistemicClaim[];
  readonly heading: string;
  readonly defects?: readonly ProceduralDefect[] | undefined;
  readonly groundingWarnings?: readonly string[] | undefined;
}): JSX.Element {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const filtered = claims.filter((claim) => matchesTab(claim.origin, activeTab));

  return (
    <section aria-labelledby="ledger-heading" className="space-y-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="ledger-heading" className="text-[1.2rem] font-bold">{heading}</h3>
        <ClaimFilterTabs activeTab={activeTab} onSelect={setActiveTab} />
      </div>
      <DefectAlertBanner defects={defects} warnings={groundingWarnings} />
      <ClaimList claims={filtered} />
    </section>
  );
}
