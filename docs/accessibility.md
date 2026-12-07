# WCAG 2.2 AA Accessibility Compliance

- **Skip Navigation & Landmarks**: Focus-visible `Skip to main content` link (`#main-content`) and semantic `<header>`, `<main>`, and `<footer>` landmarks.
- **High-Contrast Mode**: Dedicated toggle button (`aria-pressed`) switching to black/yellow high-contrast palette.
- **Live Triage Announcements**: `role="status"` with `aria-live="assertive"` announcing urgency tier, extractor mode, and computed statutory deadline.
- **Spoken Action Plan Readout**: `window.speechSynthesis` play/stop toggle in `ActionPlanView`.
- **Accessible Modal & Focus Restoration**: `AppealExportModal` supports `Escape` key dismissal and restores focus to `previousFocusRef` on close.
- **Automated Verification**: Verified with `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) on both desktop and mobile viewports with zero violations.
