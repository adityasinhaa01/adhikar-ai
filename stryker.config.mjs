/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
const config = {
  packageManager: "npm",
  reporters: ["html", "clear-text", "progress", "json"],
  jsonReporter: {
    fileName: "reports/mutation/mutation.json",
  },
  testRunner: "vitest",
  vitest: {
    configFile: "vitest.config.mts",
  },
  mutate: ["src/domain/**/*.ts"],
  coverageAnalysis: "perTest",
  thresholds: {
    high: 99.5,
    low: 95,
    break: 99.5,
  },
  tempDirName: ".stryker-tmp",
};

export default config;
