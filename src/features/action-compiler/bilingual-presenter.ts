import type { CompiledAdhikarPlan, UrgencyTier } from "@/domain/models/adhikar-types";

export type ActionPlanLanguage = "en" | "hi";

export interface BilingualLabels {
  readonly urgencyLabel: string;
  readonly deadlineHeading: string;
  readonly gapHeading: string;
  readonly actionsHeading: string;
  readonly ledgerHeading: string;
  readonly legalAidHeading: string;
  readonly readAloud: string;
  readonly stopReadout: string;
  readonly reviewExport: string;
  readonly downloadIcs: string;
  readonly readinessPrefix: string;
}

const HI_URGENCY: Record<UrgencyTier, string> = {
  CRITICAL: "अत्यंत गंभीर (CRITICAL)",
  HIGH: "उच्च प्राथमिकता (HIGH)",
  MODERATE: "मध्यम (MODERATE)",
  LOW: "कम (LOW)",
  UNKNOWN: "अज्ञात (UNKNOWN)",
};

export function getBilingualLabels(lang: ActionPlanLanguage, urgency: UrgencyTier): BilingualLabels {
  if (lang === "hi") {
    return {
      urgencyLabel: `तात्कालिकता: ${HI_URGENCY[urgency]}`,
      deadlineHeading: "वैधानिक समय-सीमा (Statutory Deadline)",
      gapHeading: "दस्तावेज़ तैयारी जांच (Evidence Gap Analysis)",
      actionsHeading: "क्रमबद्ध नागरिक कार्य चरण (Ordered Action Steps)",
      ledgerHeading: "साक्ष्य स्रोत रजिस्टर (Epistemic Ledger)",
      legalAidHeading: "निःशुल्क वैधानिक कानूनी सहायता (Free Legal Aid)",
      readAloud: "हिंदी में सुनें (Read Aloud)",
      stopReadout: "पढ़ना रोकें (Stop)",
      reviewExport: "समीक्षा एवं अपील डाउनलोड (Review & Export)",
      downloadIcs: "कैलेंडर रिमाइंडर (.ics)",
      readinessPrefix: "आवश्यक दस्तावेज़ तैयार",
    };
  }

  return {
    urgencyLabel: `Urgency: ${urgency}`,
    deadlineHeading: "Statutory Deadline",
    gapHeading: "Evidence Gap Analysis",
    actionsHeading: "Ordered Civic Action Steps",
    ledgerHeading: "Epistemic Provenance Ledger",
    legalAidHeading: "Free Statutory Legal Aid Locator",
    readAloud: "Read Action Plan Aloud",
    stopReadout: "Stop Readout",
    reviewExport: "Review & Export Appeal",
    downloadIcs: "Download Calendar Reminder (.ics)",
    readinessPrefix: "Required Records Ready",
  };
}

export function buildLocalizedSpeechText(plan: CompiledAdhikarPlan, lang: ActionPlanLanguage): string {
  if (lang === "hi") {
    const deadlinePart = plan.deadlineSummary.computedDeadlineIso
      ? `अंतिम वैधानिक तिथि ${plan.deadlineSummary.computedDeadlineIso} है।`
      : "सटीक अंतिम तिथि की पुष्टि शेष है।";
    const gapPart =
      plan.documentGap.missingDocuments.length > 0
        ? `अनुपलब्ध दस्तावेज़: ${plan.documentGap.missingDocuments.join(", ")}।`
        : "सभी आवश्यक दस्तावेज़ उपलब्ध हैं।";
    return `तात्कालिकता स्तर ${HI_URGENCY[plan.urgency]}। ${deadlinePart} ${gapPart} पहला कदम: ${plan.actions[0]?.title ?? "लिखित अपील जमा करें"}।`;
  }

  const deadlineText = plan.deadlineSummary.computedDeadlineIso
    ? `Computed deadline is ${plan.deadlineSummary.computedDeadlineIso}.`
    : "No exact statutory deadline could be computed yet.";
  const gapText =
    plan.documentGap.missingDocuments.length > 0
      ? `Missing documents: ${plan.documentGap.missingDocuments.join(", ")}.`
      : "All required documents appear present.";
  const actionsText = plan.actions.map((a) => `Step ${a.stepNumber}: ${a.title}. ${a.instruction}`).join(" ");
  return `Urgency level ${plan.urgency}. ${deadlineText} ${gapText} ${actionsText}`;
}
