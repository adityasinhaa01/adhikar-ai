import { z } from "zod";
import type { ExtractedNoticeEntity } from "@/domain/models/adhikar-types";

/** Permitted attachment MIME types verified by magic-byte inspection. */
export const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "audio/wav",
  "audio/mpeg",
  "audio/webm",
] as const;

/** Zod schema for a single base64-encoded notice attachment. */
export const AttachmentInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  mimeType: z.enum(ALLOWED_MIME_TYPES),
  base64Data: z.string().min(4).max(14_000_000),
});

/** Zod schema validating `POST /api/compile` request payloads. */
export const CompileRequestSchema = z.object({
  citizenText: z.string().trim().min(10).max(20_000),
  locationContext: z.string().trim().max(240).optional(),
  attachments: z.array(AttachmentInputSchema).max(3).default([]),
});

/** Validated compile request type inferred from {@link CompileRequestSchema}. */
export type CompileRequestInput = z.infer<typeof CompileRequestSchema>;
/** Validated attachment input type inferred from {@link AttachmentInputSchema}. */
export type AttachmentInput = z.infer<typeof AttachmentInputSchema>;

/** Zod schema validating structured notice entities extracted by Gemini or fallback rules. */
export const ExtractedNoticeEntitySchema: z.ZodType<ExtractedNoticeEntity> = z.object({
  noticeCategory: z.enum([
    "BENEFIT_TERMINATION",
    "EVICTION_OR_HOUSING",
    "DISABILITY_DENIAL",
    "WAGE_OR_UTILITY",
    "OTHER",
  ]),
  issuingAuthority: z.string().min(1),
  noticeDateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  responseWindowDays: z.number().int().nonnegative().nullable(),
  businessDaysOnly: z.boolean(),
  statutoryCitation: z.string().nullable(),
  statedReason: z.string().min(1),
  submittedDocuments: z.array(z.string()),
  vulnerableIndicators: z.array(z.string()),
  confidenceScore: z.number().min(0).max(1),
});
