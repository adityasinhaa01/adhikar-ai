import type { Metadata } from "next";
import type { JSX, ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdhikarAI — Statutory Notice & Civic Rights Action Compiler",
  description:
    "WCAG 2.2 AA accessible multimodal statutory notice, benefit denial, and civic rights action compiler.",
};

export default function RootLayout({ children }: { readonly children: ReactNode }): JSX.Element {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
