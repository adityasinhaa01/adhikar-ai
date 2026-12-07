import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const SRC_ROOT = path.resolve("src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidate = path.join(SRC_ROOT, `${specifier.slice(2)}.ts`);
      return { shortCircuit: true, url: pathToFileURL(candidate).href };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".ts")) {
      const source = fs.readFileSync(fileURLToPath(url), "utf8");
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { shortCircuit: true, format: "module", source: outputText };
    }
    return nextLoad(url, context);
  },
});

function percentile(sorted, pct) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((pct / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarize(samplesMs) {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  return {
    runs: sorted.length,
    meanMs: Number((sum / sorted.length).toFixed(4)),
    p50Ms: Number(percentile(sorted, 50).toFixed(4)),
    p95Ms: Number(percentile(sorted, 95).toFixed(4)),
  };
}

const { compileAdhikarPlanUseCase } = await import("@/application/use-cases/compile-adhikar-plan");
const { extractNoticeDeterministically } = await import("@/domain/policies/offline-fallback-extractor");
const { Sha256TtlCache } = await import("@/infrastructure/security/sha256-cache");

const offlineExtractor = {
  extract: async (input) => ({
    entity: extractNoticeDeterministically(input.sanitizedText),
    extractorMode: "DETERMINISTIC_FALLBACK",
  }),
};

const offlineVerifier = {
  verify: async () => ({ records: [], holidayDatesIso: [] }),
};

const sampleText =
  "Department of Human Services Notice of SNAP Termination dated 2026-05-01. Cite 7 C.F.R. § 273.15. Appeal within 10 business days. Enclosed: Photo ID.";
const iterations = 20;
const coldSamples = [];
const cacheSamples = [];
const cache = new Sha256TtlCache(300_000, 256);

const warmupPlan = await compileAdhikarPlanUseCase(
  { citizenText: sampleText, locationContext: "Chicago, IL", attachments: [] },
  { extractor: offlineExtractor, verifier: offlineVerifier },
);
const warmupKey = Sha256TtlCache.computeDigest([sampleText.normalize("NFC").trim(), "Chicago, IL"]);
cache.set(warmupKey, warmupPlan);

for (let i = 0; i < iterations; i += 1) {
  const t0 = performance.now();
  await compileAdhikarPlanUseCase(
    { citizenText: `${sampleText} Case #${i}`, locationContext: "Chicago, IL", attachments: [] },
    { extractor: offlineExtractor, verifier: offlineVerifier },
  );
  coldSamples.push(performance.now() - t0);
}

for (let i = 0; i < iterations; i += 1) {
  const t0 = performance.now();
  const key = Sha256TtlCache.computeDigest([sampleText.normalize("NFC").trim(), "Chicago, IL"]);
  cache.get(key);
  cacheSamples.push(performance.now() - t0);
}

const cold = summarize(coldSamples);
const cacheHit = summarize(cacheSamples);
const speedupFactor = Number((cold.meanMs / Math.max(cacheHit.meanMs, 0.0001)).toFixed(2));
const report = { generatedAtIso: new Date().toISOString(), iterations, cold, cacheHit, speedupFactor };

fs.mkdirSync(path.resolve("reports"), { recursive: true });
fs.writeFileSync(path.resolve("reports/benchmark-summary.json"), JSON.stringify(report, null, 2) + "\n");

console.log("AdhikarAI Deterministic Pipeline Benchmark (20 runs)");
console.table({
  "Cold Execution (ms)": cold,
  "SHA-256 Cache Hit (ms)": cacheHit,
});
console.log(`Cache Speedup Factor: ${speedupFactor}x`);
