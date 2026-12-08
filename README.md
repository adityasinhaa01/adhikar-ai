<div align="center">

# ⚖️ AdhikarAI (`adhikar-ai`)

**Neuro-Symbolic Statutory Notice, Benefit Denial & Civic Rights Action Compiler**

[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Google Gemini](https://img.shields.io/badge/Gemini_3.5-Flash--Lite-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Vitest](https://img.shields.io/badge/Vitest-100%25_Coverage-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![StrykerJS](https://img.shields.io/badge/StrykerJS-100%25_Mutation-EF4444?style=for-the-badge&logo=stryker&logoColor=white)](https://stryker-mutator.io/)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2_AA-0_Violations-16A34A?style=for-the-badge&logo=accessibility&logoColor=white)](https://www.w3.org/WAI/standards-guidelines/wcag/)

*Turning opaque government notices, benefit terminations, and emergency utility shutoff letters into verified statutory deadlines, evidence checklists, bilingual audio guidance, and formal legal appeal packets in seconds.*

</div>

---

## 1. The Problem Statement

Every year, millions of citizens lose essential public benefits, healthcare coverage, disability support, or critical household utilities—not because they lack legal eligibility, but because **administrative notices are engineered for bureaucracy rather than comprehension**:

1. **Opaque Legal Jargon & Dense Citations:** Notices cite fragmented statutes (such as `7 C.F.R. § 273.15` or `20 C.F.R. § 404.909`) without explaining what the citizen actually owes or which specific records are missing.
2. **Hidden & Miscalculated Statutory Deadlines:** Appeal windows vary wildly—from **48-hour emergency medical utility shutoffs** to **10-business-day benefit fair hearings** or **30-day good-cause tolling windows**—and frequently shift across weekends and federal public holidays. Missing a cutoff by a single day forfeits administrative appeal rights.
3. **LLM Hallucination Risk in Civic-Legal Workflows:** Pure generative AI chatbots frequently invent statutory citations, miscount business days, or fabricate legal claims—posing severe real-world risks when a citizen submits an appeal to a government agency.
4. **Accessibility & Language Barriers:** Vulnerable citizens—including elderly residents, people with disabilities, and non-English speakers—struggle with dense PDFs, scanned letters, and inaccessible digital portals.

---

## 2. Chosen Vertical, Approach & How the Solution Works

### Chosen Vertical
**Civic Rights, Public Benefits & Statutory Notice Navigation** — a citizen-first multilingual architecture featuring a bilingual English + हिंदी (Devanagari) UI and `hi-IN` speech readout, cleanly extensible to Indian NFSA/RTI/SERC statutory adapters via `StatutoryVerifierPort` (`src/application/ports/statutory-verifier-port.ts`).

### Approach & Neuro-Symbolic Logic
Pure LLM chatbots hallucinate statutory citations, miscount business-day deadlines across holidays, and lack auditable provenance. AdhikarAI pairs **Gemini 3.5 Flash-Lite** structured entity extraction (with deterministic offline fallback) with **pure TypeScript symbolic domain rules** (`100%` StrykerJS mutation-tested) and **concurrent live statutory API verification** (`Federal Register`, `Nager.Date`, `US Census`).

### How the Solution Works (Step-by-Step)
1. **Intake & Sanitization:** Citizen submits notice text, voice dictation, or magic-byte-verified PDF/image/audio attachments; input is Unicode `NFC`-normalized and fenced in `<untrusted_citizen_input>`.
2. **Structured Extraction:** Gemini 3.5 Flash-Lite (or deterministic fallback) extracts agency, notice date, statutory citation, response window, submitted documents, and vulnerability signals.
3. **Concurrent Verification & Symbolic Compilation:** `CompositeStatutoryVerifier` queries Federal Register, Nager.Date, and US Census concurrently with circuit breakers, then pure domain policies compute holiday-adjusted deadlines, evidence gaps, urgency tier, and epistemic claims.
4. **Accessible Action Packet:** Citizens review the readiness checklist, download `.ics` calendar reminders, listen in English/Hindi, ask grounded follow-up questions (`/api/clarify`), and export a human-confirmed appeal packet.

### Assumptions Made
- **Jurisdictional Defaults:** US Federal/State statutory windows and Nager.Date US holiday calendars are used in this MVP because Federal Register, Nager.Date, and US Census expose open, zero-key deterministic REST endpoints; Indian or regional adapters plug directly into `StatutoryVerifierPort`.
- **Stateless Privacy:** All processing is ephemeral and stateless with no persistent PII database; logs strip emails, phones, SSNs, and API keys via `redactingLogger`.
- **Human-in-the-Loop Legal Review:** AdhikarAI provides statutory organization and draft preparation, requiring explicit citizen sign-off before submitting any legal appeal.

**AdhikarAI** implements this through a **Neuro-Symbolic Civic Rights Architecture**:

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│  1. MULTIMODAL CITIZEN INTAKE                                                    │
│     • Paste notice text, dictate via Web Speech API, or upload PDF/Image/Audio   │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  2. NEURAL EXTRACTION (Gemini 3.5 Flash-Lite + Deterministic Offline Fallback)   │
│     • Extracts agency name, notice date, statutory citations, adverse action,    │
│       response window, and attached vs. missing records into strict JSON schema   │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  3. SYMBOLIC DOMAIN ENGINE & LIVE PUBLIC STATUTORY VERIFICATION                  │
│     • Concurrent API checks: Federal Register + Nager.Date Holidays + US Census  │
│     • Pure deterministic calculation of business-day cutoffs, weekend/holiday    │
│       roll-forwards, good-cause tolling windows, urgency triage & evidence gaps  │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  4. HUMAN-CONFIRMED CIVIC ACTION PACKET & ACCESSIBLE GUIDANCE                    │
│     • Interactive Document Readiness Checklist & Print-Ready Appeal Letter        │
│     • One-Click RFC 5545 (.ics) Statutory Deadline Calendar Reminders            │
│     • Bilingual English / हिंदी (Devanagari) View + hi-IN Speech Synthesis        │
│     • Grounded Clarification Chatbot & Verified Legal-Aid Office Locator         │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Core Capabilities

* **Multimodal Notice & Evidence Intake:** Accepts pasted text, live voice dictation (`SpeechRecognition`), and up to 3 supporting files (`PDF`, `PNG`, `JPEG`, `WEBP`, `WAV`, `MP3`, `WEBM` up to `14 MB`) validated via binary magic-byte inspection.
* **Holiday-Adjusted Statutory Deadline Engine:** Computes exact appeal deadlines using `CALENDAR_DAYS`, `BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD`, and `GOOD_CAUSE_TOLLING` rules verified against live **Nager.Date** public holiday calendars.
* **Interactive Evidence Gap & Readiness Checklist:** Separates verified attached records from missing statutory requirements with real-time progress tracking (`role="progressbar"`) and 1-click re-compilation as the user gathers documents.
* **Grounded Clarification & Appeal Refinement Chatbot (`/api/clarify`):** Answers citizen follow-up questions strictly grounded in the compiled statutes, deadlines, and draft appeal—never fabricating external legal advice.
* **Bilingual (`English` / `हिंदी`) & WCAG 2.2 AA Accessibility:** Features a warm editorial Light/Dark theme switch, a 7:1+ WCAG AAA High-Contrast mode, `hi-IN` audio readout (`window.speechSynthesis`), keyboard-trapped accessible modals, and **0 `@axe-core/playwright` violations**.
* **Human-in-the-Loop Formal Appeal Packet & `.ics` Export:** Generates a structured administrative appeal & stay request requiring explicit human sign-off, paired with downloadable `.txt`, print-ready `@media print` formatting, and RFC 5545 `.ics` calendar alarms (`-48h` and `-24h`).

---

## 3. Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend & UI** | ![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) |
| **AI & Neuro-Symbolic Extraction** | ![Google Gemini](https://img.shields.io/badge/@google/genai-Gemini_3.5_Flash--Lite-4285F4?style=flat-square&logo=googlegemini&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-Schema_Validation-3E67B1?style=flat-square&logo=zod&logoColor=white) |
| **Public Statutory APIs** | **Federal Register API** (CFR/Statute verification) · **Nager.Date API** (Public holidays) · **US Census Geocoder API** (Jurisdiction resolution) |
| **Testing & Mutation QA** | ![Vitest](https://img.shields.io/badge/Vitest-Coverage_V8-6E9F18?style=flat-square&logo=vitest&logoColor=white) ![StrykerJS](https://img.shields.io/badge/StrykerJS-Mutation_Testing-EF4444?style=flat-square&logo=stryker&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-E2E_&_Axe_A11y-2EAD33?style=flat-square&logo=playwright&logoColor=white) |
| **Static Analysis & DevOps** | ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white) · **dependency-cruiser** · **knip** · **jscpd** · ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) · ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white) · **Render IaC (`render.yaml`)** |

---

## 4. Technical Architecture & Engineering Rigor

### Hexagonal (Ports & Adapters) Architecture

AdhikarAI enforces strict architectural boundaries verified automatically by `dependency-cruiser` (0 violations across 60 modules):

```mermaid
flowchart LR
  UI["Features & App Router UI (WCAG 2.2 AA)"] --> API["/api/compile, /api/clarify & /api/health"]
  API --> Sec["Security Boundary (Origin 403, Rate Limit 429, 14MB Cap, Magic Bytes 415, SHA-256 Cache)"]
  Sec --> UC["Application Use Cases (compileAdhikarPlanUseCase)"]
  UC --> Domain["Pure Domain Core (Sanitizer, Deadline Engine, Gap Solver, Urgency, Appeal Compiler)"]
  UC --> Ports["Outbound Ports (NoticeExtractorPort, StatutoryVerifierPort, ClarifyAssistantPort)"]
  Ports -.-> Gemini["Gemini Adapters (@google/genai) + Deterministic Offline Fallback"]
  Ports -.-> Verifiers["CompositeStatutoryVerifier (Promise.allSettled)"]
  Verifiers --> FR["Federal Register API"]
  Verifiers --> Nager["Nager.Date Holiday API"]
  Verifiers --> Census["US Census Geocoder API"]
```

### Directory Structure

```text
├── .github/workflows/       # Automated CI quality, security, coverage & E2E gates
├── docs/                    # Architecture, security, testing, accessibility & traceability specs
├── scripts/                 # Custom AST complexity checker, secret scanner & audit report generator
├── src/
│   ├── app/                 # Next.js 15 App Router pages, global theme tokens & REST API routes
│   ├── domain/              # 100% pure, side-effect-free legal/statutory calculation & appeal engine
│   ├── application/         # Use-case orchestrators & hexagonal port interfaces
│   ├── infrastructure/      # Gemini AI adapters, public API verifiers, rate limiter & SHA-256 cache
│   └── features/            # Modular accessible React UI components & state controller hook
├── tests/                   # Unit, boundary, contract, API integration, Playwright E2E & a11y suites
├── Dockerfile               # Multi-stage Node 22 Alpine non-root production image
├── docker-compose.yml       # Local container orchestration with /api/health check
└── render.yaml              # Render Infrastructure-as-Code deployment blueprint
```

### Security, Performance & Engineering Standards

* **Defense-in-Depth Input & Boundary Security:**
  * **Binary Magic-Byte Validation (`415`):** Inspects actual file headers rather than trusting client-supplied MIME types.
  * **Prompt-Injection Fencing:** Normalizes citizen text to Unicode `NFC`, strips control characters, and isolates untrusted input inside `<untrusted_citizen_input>` / `<untrusted_citizen_question>` XML boundaries.
  * **API Protection:** Strict `Origin` validation (`403`), sliding-window IP rate limiting (`429`), `14 MB` payload enforcement (`413`), hardened CSP/HSTS headers in `next.config.ts`, and PII-redacting structured logging.
* **Resilient Low-Latency Execution:**
  * Public statutory verifiers execute concurrently via `Promise.allSettled` with `AbortSignal.timeout(4000)` so slow upstream government APIs never block the user.
  * Identical payloads hit an in-memory **SHA-256 TTL deduplication cache** for sub-millisecond responses.
  * Full **Deterministic Offline Fallback** guarantees functional appeal compilation even without an active Gemini API key.

---

## 5. Verification & Quality Audit Results

| Verification Gate | Tooling & Threshold | Observed Result |
|---|---|---|
| **Static & Architectural Quality** | `dependency-cruiser`, `knip`, `jscpd`, ESLint (`complexity <= 8`), `check-complexity.mjs` (`<= 180` lines/file) | **0** dependency violations, **0%** code duplication, **0** unused items, **0** complexity violations |
| **Security & Secret Hygiene** | `check-secrets.mjs`, boundary unit & integration suites | **0** hardcoded secrets; `403`/`413`/`415`/`429` boundary guards verified |
| **Unit & Integration Coverage** | Vitest (`@vitest/coverage-v8`) | **100%** Statements · **98.64%** Branches · **100%** Functions · **100%** Lines |
| **Domain Mutation Testing** | StrykerJS across `src/domain/**/*.ts` | **100.00% Mutation Score** (`501` killed, `7` timeout, `0` survived / `508` total) |
| **End-to-End User Journeys** | Playwright (`desktop-chromium` & `mobile-chromium`) | **2 / 2** full-stack journeys passing |
| **Accessibility Compliance** | `@axe-core/playwright` (WCAG 2.2 AA) | **0** accessibility violations across desktop (`1280×800`) and mobile (`390×844`) |

---

## 6. Quick Start & Deployment

### Local Development & Full Audit

```bash
# 1. Configure environment variables
cp .env.example .env.local
# Add your GEMINI_API_KEY inside .env.local (optional; falls back cleanly if omitted)

# 2. Install dependencies
npm install

# 3. Run full static, security, coverage & production build verification
npm run verify

# 4. Run StrykerJS mutation suite, Playwright E2E, and WCAG 2.2 AA audit
npm run test:mutation
NO_PROXY=127.0.0.1,localhost npm run test:e2e
NO_PROXY=127.0.0.1,localhost npm run test:a11y
```

### Run with Docker

```bash
GEMINI_API_KEY=your_gemini_api_key docker compose up --build
```

The application will be live at `http://localhost:3000` with automated health checks at `/api/health`. For cloud deployment instructions (Vercel + Render), see [deployment_guide.md](deployment_guide.md).

---

## 7. Audit Artifacts & Documentation

* **Quality, Scorecard & Rubric Reports:** [SCORECARD.md](SCORECARD.md) · [CODE_QUALITY.md](CODE_QUALITY.md) · [code-quality-report.json](code-quality-report.json) · [TESTING.md](TESTING.md) · [testing-report.json](testing-report.json) · [SECURITY.md](SECURITY.md) · [EFFICIENCY.md](EFFICIENCY.md) · [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) · [API_DOCS.md](API_DOCS.md)
* **Architecture Decision Records:** [ADR-001](docs/adr/001-neuro-symbolic-statutory-compilation.md) · [ADR-002](docs/adr/002-hexagonal-ports-and-adapters.md) · [ADR-003](docs/adr/003-stateless-pii-redaction-and-prompt-fencing.md)
* **Engineering Specifications:** [docs/architecture.md](docs/architecture.md) · [docs/security.md](docs/security.md) · [docs/threat-model.md](docs/threat-model.md) · [docs/openapi.yaml](docs/openapi.yaml) · [docs/testing.md](docs/testing.md) · [docs/accessibility.md](docs/accessibility.md) · [docs/performance.md](docs/performance.md) · [docs/quality-report.md](docs/quality-report.md) · [docs/requirements-traceability.md](docs/requirements-traceability.md)
