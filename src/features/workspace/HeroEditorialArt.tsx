"use client";

function EditorialBackgroundSvg() {
  return (
    <svg viewBox="0 0 480 260" className="pointer-events-none absolute inset-0 h-full w-full opacity-25" fill="none">
      <path d="M-10 45 C65 10, 110 95, 195 55 C265 20, 325 80, 490 30" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="6 6" />
      <path d="M18 225 C95 170, 175 245, 270 195 C355 150, 420 225, 495 190" stroke="#2D4F3E" strokeWidth="3" strokeLinecap="round" />
      <circle cx="42" cy="36" r="14" fill="#EA580C" fillOpacity="0.22" />
      <circle cx="435" cy="222" r="22" fill="#2D4F3E" fillOpacity="0.22" />
      <path d="M225 18 L242 26 L232 42 Z" fill="#4A6B5D" fillOpacity="0.3" />
    </svg>
  );
}

function SearchFolderCluster() {
  return (
    <div className="relative flex flex-col items-start gap-2">
      <div className="relative -rotate-3 rounded-lg border-2 border-[#181715] bg-[var(--bg-surface)] p-2.5 shadow-sm">
        <span className="font-mono-code mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Search</span>
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none">
          <rect x="6" y="6" width="34" height="36" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M14 26 H32 M23 14 V34 M15 18 L23 15 L31 18" stroke="#EA580C" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="45" cy="24" r="9" fill="#FAF8F5" stroke="#181715" strokeWidth="2" />
          <path d="M51 31 L59 39" stroke="#181715" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="ml-3 flex items-center gap-1.5 rounded-md border border-[#181715] bg-[#EA580C] px-2.5 py-1 text-[10px] font-bold text-[#181715] shadow-xs">
        <span aria-hidden="true">📁</span>
        <span>Case Records</span>
      </div>
    </div>
  );
}

function DeadlineChecklistBlock() {
  return (
    <div className="relative z-10 flex flex-col gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 shadow-xs">
      <span className="font-mono-code w-fit rounded border border-[var(--accent-warm)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-warm)]">
        7 C.F.R. § 273.15 • Verified
      </span>
      <p className="text-base leading-tight font-bold text-[var(--text-primary)]">Deadline: 10 Business Days</p>
      <div className="space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[11px] font-semibold">
        <p>☑ Official Appeal Stay Requested</p>
        <p>☑ Verification Stamp</p>
      </div>
      <div className="flex items-center gap-2 text-[10px] font-semibold text-[var(--text-muted)]">
        <svg viewBox="0 0 40 24" className="h-5 w-8" fill="none">
          <rect x="2" y="4" width="16" height="16" rx="2" stroke="#2D4F3E" strokeWidth="1.6" />
          <path d="M2 9 H18 M6 2 V5 M14 2 V5" stroke="#2D4F3E" strokeWidth="1.5" />
          <circle cx="30" cy="12" r="8" stroke="#EA580C" strokeWidth="1.6" />
          <path d="M30 8 V12 L33 14" stroke="#EA580C" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>Holiday-Adjusted</span>
      </div>
    </div>
  );
}

function AppealPacketSealColumn() {
  return (
    <div className="relative z-10 flex flex-col items-end gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-bold text-[var(--text-primary)]">✓ Grounded Legal Verification Completed</span>
      </div>
      <span className="rounded-full border border-[var(--accent-warm)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-warm)]">
        WCAG 2.2 AA
      </span>
      <div className="relative rotate-2 rounded-lg border border-[#2F2C29] bg-[var(--bg-surface)] p-2.5 shadow-sm">
        <p className="font-mono-code text-[10px] font-extrabold text-[var(--text-primary)]">Appeal Packet - READY</p>
        <div className="mt-1.5 space-y-1">
          <div className="h-1 w-24 rounded bg-[var(--border-strong)]" />
          <div className="h-1 w-20 rounded bg-[var(--border-strong)]" />
          <div className="h-1 w-16 rounded bg-[var(--border-strong)]" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">✍</span>
          <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none">
            <circle cx="24" cy="24" r="20" stroke="#4B32C3" strokeWidth="1.8" strokeDasharray="3 2" />
            <circle cx="24" cy="24" r="14" stroke="#2F2C29" strokeWidth="1.2" />
            <path d="M16 28 H32 M24 14 V28 M17 19 L24 16 L31 19" stroke="#4B32C3" strokeWidth="1.5" strokeLinecap="round" />
            <text x="24" y="38" textAnchor="middle" fill="#4B32C3" fontSize="5" fontWeight="bold">OFFICIAL STAMP</text>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function HeroEditorialArt() {
  return (
    <div
      aria-hidden="true"
      role="img"
      className="relative hidden h-full min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm lg:flex"
    >
      <EditorialBackgroundSvg />
      <div className="relative z-10 grid w-full grid-cols-[auto_1fr_auto] items-center gap-3">
        <SearchFolderCluster />
        <DeadlineChecklistBlock />
        <AppealPacketSealColumn />
      </div>
    </div>
  );
}
