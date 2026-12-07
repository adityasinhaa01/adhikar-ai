import { describe, expect, it, vi, afterEach } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import HomePage from "@/app/page";
import { validateAndEncodeFiles } from "@/features/notice-capture/attachment-helpers";

describe("Notice capture & workspace UI", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads a synthetic demo scenario, toggles high contrast, and compiles a plan", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          cached: false,
          plan: {
            planId: "ui-plan-1",
            generatedAtIso: "2026-06-10T00:00:00.000Z",
            urgency: "HIGH",
            extractorMode: "DETERMINISTIC_FALLBACK",
            deadlineSummary: {
              noticeDateIso: "2026-06-08",
              computedDeadlineIso: "2026-06-22",
              daysRemaining: 12,
              isExpired: false,
              goodCauseEligible: false,
              holidaysApplied: [],
              ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
            },
            documentGap: {
              requiredDocuments: ["Photo ID"],
              verifiedPresent: ["Photo ID"],
              missingDocuments: [],
            },
            claims: [
              {
                id: "c1",
                origin: "DOCUMENT_EXTRACTED",
                statement: "Extracted authority",
                citation: "7 CFR 273.15",
              },
            ],
            actions: [
              {
                stepNumber: 1,
                title: "Submit Appeal",
                instruction: "Send letter.",
                deadlineIso: "2026-06-22",
                requiresHumanSignOff: true,
              },
            ],
            formalAppealDraft: "APPEAL DRAFT",
            safetyDisclaimer: "Disclaimer text",
          },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<HomePage />);
    const contrastBtn = screen.getByRole("button", { name: /High-Contrast Theme/i });
    fireEvent.click(contrastBtn);
    expect(contrastBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: /SNAP\/Medicaid Termination/i }));
    const textarea = screen.getByLabelText(/Notice Text or Citizen Description/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain("SNAP");

    fireEvent.click(screen.getByRole("button", { name: /Compile Statutory Action Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Urgency: HIGH");
    });

    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              answer: "Income Proof can be added.",
              suggestedDocumentToAdd: "Income Proof",
              groundedCitations: [],
            }),
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              cached: false,
              plan: {
                planId: "ui-plan-2",
                generatedAtIso: "2026-06-10T00:00:00.000Z",
                urgency: "MODERATE",
                extractorMode: "DETERMINISTIC_FALLBACK",
                deadlineSummary: {
                  noticeDateIso: "2026-06-08",
                  computedDeadlineIso: "2026-06-22",
                  daysRemaining: 12,
                  isExpired: false,
                  goodCauseEligible: false,
                  holidaysApplied: [],
                  ruleApplied: "BUSINESS_DAYS_WITH_HOLIDAY_ROLL_FORWARD",
                },
                documentGap: { requiredDocuments: ["Photo ID"], verifiedPresent: ["Photo ID"], missingDocuments: [] },
                claims: [],
                actions: [],
                formalAppealDraft: "APPEAL DRAFT",
                safetyDisclaimer: "Disclaimer text",
              },
            }),
            { status: 200 },
          ),
        ),
    );
    fireEvent.click(screen.getByRole("button", { name: /Ask Grounded Clarification Assistant/i }));
    fireEvent.click(screen.getByRole("button", { name: /Which document should I gather first/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Add to My Gathered Documents/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Add to My Gathered Documents/i }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Urgency: MODERATE");
    });

    fireEvent.click(screen.getAllByRole("button", { name: "Open Civic Rights Chatbot" })[1]!);
  });

  it("renders LandingOverview hero, pre-compile chatbot card, and scroll/focus actions", () => {
    render(<HomePage />);
    expect(screen.getByText(/Turn Any Government Notice/i)).toBeInTheDocument();
    expect(screen.getByText(/into a verified legal appeal\./i)).toBeInTheDocument();

    const a11yBtn = screen.getByRole("button", { name: "Accessibility options" });
    fireEvent.click(a11yBtn);
    fireEvent.click(screen.getByRole("button", { name: "Dark Theme" }));
    fireEvent.click(a11yBtn);
    fireEvent.click(screen.getByRole("button", { name: "High Contrast" }));
    fireEvent.click(a11yBtn);
    fireEvent.click(screen.getByRole("button", { name: "Light Theme" }));

    const themeBtn = screen.getByRole("button", { name: /Toggle Light or Dark Theme/i });
    expect(themeBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(themeBtn);
    expect(themeBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(themeBtn);
    expect(themeBtn).toHaveAttribute("aria-pressed", "false");

    const hcBtn = screen.getByRole("button", { name: /High-Contrast Theme/i });
    fireEvent.click(hcBtn);
    expect(screen.getByRole("button", { name: /Standard Theme/i })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: /Standard Theme/i }));

    fireEvent.click(screen.getByRole("button", { name: /Compile Your Notice Now/i }));
    expect(document.activeElement).toBe(screen.getByLabelText(/Notice Text or Citizen Description/i));

    fireEvent.click(screen.getByRole("button", { name: /Load Demo Notice & Ask Assistant/i }));
    expect((screen.getByLabelText(/Notice Text or Citizen Description/i) as HTMLTextAreaElement).value).toContain("SNAP");

    fireEvent.click(screen.getAllByRole("button", { name: /Open Civic Rights Chatbot/i })[0]!);
  });

  it("validates attachments client-side and allows removal", async () => {
    render(<HomePage />);
    const input = screen.getByLabelText(/Supporting Documents or Audio/i) as HTMLInputElement;
    fireEvent.change(input, { target: { files: [] } });

    const badFile = new File(["hello"], "evil.exe", { type: "application/x-msdownload" });
    fireEvent.change(input, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("unsupported file type");
    });

    const goodFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "notice.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [goodFile] } });
    await waitFor(() => {
      expect(screen.getByText(/notice\.png \(image\/png\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Remove notice\.png/i }));
    expect(screen.queryByText(/notice\.png/i)).not.toBeInTheDocument();

    const hugeFile = new File([new Uint8Array(10)], "huge.png", { type: "image/png" });
    Object.defineProperty(hugeFile, "size", { value: 5 * 1024 * 1024 });
    fireEvent.change(input, { target: { files: [hugeFile] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("exceeds 4 MB");
    });

    const fourFiles = [1, 2, 3, 4].map(
      (n) => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], `f${n}.png`, { type: "image/png" }),
    );
    fireEvent.change(input, { target: { files: fourFiles } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Maximum 3 attachments allowed.");
    });
  });

  it("supports SpeechRecognition voice dictation when available", () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const instances: MockSpeechRecognition[] = [];
    class MockSpeechRecognition {
      public continuous = false;
      public interimResults = false;
      public lang = "";
      public onresult: ((e: unknown) => void) | null = null;
      public onerror: (() => void) | null = null;
      public onend: (() => void) | null = null;
      public start = startMock;
      public stop = stopMock;
      public constructor() {
        instances.push(this);
      }
    }
    vi.stubGlobal("SpeechRecognition", MockSpeechRecognition);

    render(<HomePage />);
    fireEvent.change(screen.getByLabelText(/Notice Text or Citizen Description/i), {
      target: { value: "First line" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Dictate Situation/i }));
    expect(startMock).toHaveBeenCalledOnce();

    act(() => {
      instances[0]?.onresult?.({ results: [] });
      instances[0]?.onresult?.({ results: [[{ transcript: "Spoken notice detail" }]] });
      instances[0]?.onerror?.();
      instances[0]?.onend?.();
    });
    expect((screen.getByLabelText(/Notice Text or Citizen Description/i) as HTMLTextAreaElement).value).toContain(
      "Spoken notice detail",
    );

    fireEvent.change(screen.getByLabelText(/Notice Text or Citizen Description/i), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /Dictate Situation/i }));
    act(() => {
      instances[1]?.onresult?.({ results: [[{ transcript: "Fresh voice text" }]] });
    });
    expect((screen.getByLabelText(/Notice Text or Citizen Description/i) as HTMLTextAreaElement).value).toBe(
      "Fresh voice text",
    );
    fireEvent.click(screen.getByRole("button", { name: /Stop Dictation/i }));
    expect(stopMock).toHaveBeenCalled();

    vi.stubGlobal("SpeechRecognition", undefined);
    fireEvent.click(screen.getByRole("button", { name: /Dictate Situation/i }));
    vi.unstubAllGlobals();
  });

  it("displays generic fallback error when API rejects with non-Error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject("network-string-failure")));
    render(<HomePage />);
    fireEvent.change(screen.getByLabelText(/Notice Text or Citizen Description/i), {
      target: { value: "Valid citizen notice text longer than 10 characters." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Compile Statutory Action Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Unable to compile action plan.");
    });
  });

  it("displays status fallback error when API error JSON has no message", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({}), { status: 500 })));
    render(<HomePage />);
    fireEvent.change(screen.getByLabelText(/Notice Text or Citizen Description/i), {
      target: { value: "Valid citizen notice text longer than 10 characters." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Compile Statutory Action Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Request failed with status 500");
    });
  });

  it("displays API error alert when compile request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { message: "Rate limit hit" } }), { status: 429 })),
    );
    render(<HomePage />);
    fireEvent.change(screen.getByLabelText(/Notice Text or Citizen Description/i), {
      target: { value: "Valid citizen notice text longer than 10 characters." },
    });
    fireEvent.change(screen.getByLabelText(/Jurisdiction \/ Address/i), { target: { value: "Austin, TX" } });
    fireEvent.click(screen.getByRole("button", { name: /Compile Statutory Action Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Rate limit hit");
    });
  });

  it("rejects file read failures in validateAndEncodeFiles", async () => {
    class FailingReader {
      public result: string | ArrayBuffer | null = null;
      public error: Error | null = null;
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      public readAsDataURL(): void {
        this.onerror?.();
      }
    }
    vi.stubGlobal("FileReader", FailingReader);
    const file = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "bad.png", { type: "image/png" });
    await expect(validateAndEncodeFiles([file], 0)).rejects.toThrow("Unable to read file");

    class RawStringReader {
      public result: string | ArrayBuffer | null = "RAW_BASE64_NO_COMMA";
      public error: Error | null = null;
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      public readAsDataURL(): void {
        this.onload?.();
      }
    }
    vi.stubGlobal("FileReader", RawStringReader);
    const res = await validateAndEncodeFiles([file, new File(["x"], "unknown.bin", { type: "" })], 0);
    expect(res.accepted[0]?.base64Data).toBe("RAW_BASE64_NO_COMMA");
    expect(res.errors[0]).toContain("unknown");

    class NonStringReader {
      public result: string | ArrayBuffer | null = new ArrayBuffer(2);
      public error: Error | null = null;
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      public readAsDataURL(): void {
        this.onload?.();
      }
    }
    vi.stubGlobal("FileReader", NonStringReader);
    await expect(validateAndEncodeFiles([file], 0)).rejects.toThrow("Unexpected file reader result");
    vi.unstubAllGlobals();
  });
});
