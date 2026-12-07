import { z } from "zod";

/** Performs a timeout-bounded (`AbortSignal.timeout(4000)`) HTTP GET and parses a JSON response. */
export async function httpFetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  timeoutMs = 4000,
): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${url}`);
  }

  const raw: unknown = await response.json();
  return schema.parse(raw);
}
