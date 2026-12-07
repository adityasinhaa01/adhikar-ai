import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "coverage", "reports", ".stryker-tmp", "playwright-report"]);
const SECRET_PATTERNS = [
  { name: "Google API Key", regex: /AIza[0-9A-Za-z_-]{35}/g },
  { name: "Private Key Block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/g },
  { name: "Generic Bearer Token", regex: /Bearer\s+[A-Za-z0-9._-]{24,}/g },
  { name: "Hardcoded GEMINI_API_KEY", regex: /GEMINI_API_KEY\s*[:=]\s*["'][A-Za-z0-9_-]{16,}["']/g },
];

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(fullPath));
    } else if (/\.(ts|tsx|js|mjs|cjs|json|md|yml|yaml|env.*)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

const findings = [];
for (const filePath of walk(process.cwd())) {
  const rel = path.relative(process.cwd(), filePath);
  if (rel === "scripts/check-secrets.mjs" || rel === ".env.local" || rel === ".env") continue;
  const content = fs.readFileSync(filePath, "utf8");
  for (const { name, regex } of SECRET_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(content)) {
      findings.push(`${rel}: matched ${name}`);
    }
  }
}

if (findings.length > 0) {
  console.error("Secret scan failed:\n" + findings.join("\n"));
  process.exit(1);
}

console.log("Secret scan passed: 0 hardcoded secrets detected.");
