"use client";

import type { JSX } from "react";

export function HeroEditorialArt(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      role="img"
      className="relative hidden h-full min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm lg:flex"
    >
      <img src="/hero-editorial-art.svg" alt="" aria-hidden="true" className="h-auto w-full" />
    </div>
  );
}
