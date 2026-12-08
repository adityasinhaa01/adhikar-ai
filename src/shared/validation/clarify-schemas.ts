import { z } from "zod";

const ClaimSchema = z.object({
  id: z.string(),
  origin: z.enum([
    "VERIFIED_STATUTE_API",
    "DOCUMENT_EXTRACTED",
    "USER_REPORTED",
    "POLICY_INFERRED",
    "MISSING_REQUIRED",
  ]),
  statement: z.string(),
  citation: z.string(),
});

const CompiledPlanSchema = z.object({
  planId: z.string().min(1),
  generatedAtIso: z.string(),
  urgency: z.enum(["CRITICAL", "HIGH", "MODERATE", "LOW", "UNKNOWN"]),
  extractorMode: z.enum(["GEMINI_LIVE", "DETERMINISTIC_FALLBACK"]),
  deadlineSummary: z.object({
    noticeDateIso: z.string().nullable(),
    computedDeadlineIso: z.string().nullable(),
    daysRemaining: z.number().nullable(),
    isExpired: z.boolean(),
    goodCauseEligible: z.boolean(),
    holidaysApplied: z.array(z.string()),
    ruleApplied: z.string(),
    calculationTrace: z.array(z.string()).optional(),
  }),
  documentGap: z.object({
    requiredDocuments: z.array(z.string()),
    verifiedPresent: z.array(z.string()),
    missingDocuments: z.array(z.string()),
  }),
  claims: z.array(ClaimSchema),
  actions: z.array(
    z.object({
      stepNumber: z.number(),
      title: z.string(),
      instruction: z.string(),
      deadlineIso: z.string().nullable(),
      requiresHumanSignOff: z.boolean(),
    }),
  ),
  formalAppealDraft: z.string(),
  safetyDisclaimer: z.string(),
  proceduralDefects: z
    .array(
      z.object({
        code: z.enum(["TRUNCATED_WINDOW", "COERCIVE_WAIVER", "MISSING_DOCKET_REF"]),
        severity: z.enum(["HIGH", "MEDIUM"]),
        summary: z.string(),
        legalBasis: z.string(),
      }),
    )
    .optional(),
  groundingWarnings: z.array(z.string()).optional(),
});

/** Zod schema for a closed-loop clarification mutation patch. */
const PlanMutationPatchSchema = z.object({
  resolvedDocumentIds: z.array(z.string()).optional(),
  correctedServiceDateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  additionalFacts: z.array(z.string()).optional(),
});

/** Zod schema for a single user or assistant turn in clarification history. */
export const ClarifyHistoryTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(2000),
});

/** Zod schema validating `POST /api/clarify` request payloads. */
export const ClarifyRequestSchema = z.object({
  plan: CompiledPlanSchema,
  question: z.string().trim().min(3).max(1000),
  history: z.array(ClarifyHistoryTurnSchema).max(12).default([]),
});

/** Zod schema validating grounded clarification assistant responses. */
export const ClarifyResponseSchema = z.object({
  answer: z.string().min(1),
  suggestedDocumentToAdd: z.string().nullable(),
  groundedCitations: z.array(z.string()),
  planPatch: PlanMutationPatchSchema.optional(),
});

/** Validated clarification response type inferred from {@link ClarifyResponseSchema}. */
export type ClarifyResponseOutput = z.infer<typeof ClarifyResponseSchema>;
/** Validated conversation history turn type inferred from {@link ClarifyHistoryTurnSchema}. */
export type ClarifyHistoryTurn = z.infer<typeof ClarifyHistoryTurnSchema>;
