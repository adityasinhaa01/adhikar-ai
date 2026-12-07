import { z } from "zod";

const EnvSchema = z.object({
  GEMINI_API_KEY: z
    .string()
    .optional()
    .transform((val) => {
      const trimmed = val?.trim();
      return trimmed && trimmed.length > 0 ? trimmed : undefined;
    }),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.5-flash-lite"),
  ALLOWED_ORIGINS: z.string().optional(),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(30),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  CACHE_TTL_MS: z.coerce.number().int().positive().default(300_000),
  CACHE_MAX_ENTRIES: z.coerce.number().int().positive().default(256),
});

type AppEnv = z.infer<typeof EnvSchema>;

/** Parses and validates runtime environment configuration via Zod with safe operational defaults. */
export function getEnv(): AppEnv {
  return EnvSchema.parse(process.env);
}
