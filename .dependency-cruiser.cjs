/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies are forbidden across all layers.",
      from: {},
      to: { circular: true },
    },
    {
      name: "domain-is-pure",
      severity: "error",
      comment: "Domain layer must have zero dependencies on application, infrastructure, features, app, or shared.",
      from: { path: "^src/domain" },
      to: {
        path: "^src/(application|infrastructure|features|app|shared)",
      },
    },
    {
      name: "application-no-infra-or-ui",
      severity: "error",
      comment: "Application layer may only depend on domain and shared, never infrastructure, features, or app.",
      from: { path: "^src/application" },
      to: {
        path: "^src/(infrastructure|features|app(/|$))",
      },
    },
    {
      name: "features-no-direct-infra",
      severity: "error",
      comment: "UI features must not import infrastructure or app API routes directly.",
      from: { path: "^src/features" },
      to: {
        path: "^src/(infrastructure|app(/|$))",
      },
    },
  ],
  options: {
    doNotFollow: {
      path: "node_modules",
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: "tsconfig.json",
    },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
    },
  },
};
