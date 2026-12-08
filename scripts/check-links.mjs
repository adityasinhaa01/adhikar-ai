import fs from "node:fs";
import path from "node:path";

function collectMarkdownFiles(dir, recursive) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && recursive) {
      results.push(...collectMarkdownFiles(fullPath, true));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

const mdFiles = [
  ...collectMarkdownFiles(path.resolve("."), false),
  ...collectMarkdownFiles(path.resolve("docs"), true),
];

const LINK_REGEX = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const broken = [];
let checkedCount = 0;

for (const mdFile of mdFiles) {
  const raw = fs.readFileSync(mdFile, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  for (const match of raw.matchAll(LINK_REGEX)) {
    const target = match[1];
    if (!target || /^(https?:|mailto:|#|file:|<)/i.test(target)) continue;
    const cleanTarget = target.split("#")[0]?.split("?")[0];
    if (!cleanTarget) continue;
    checkedCount += 1;
    const resolved = path.resolve(path.dirname(mdFile), cleanTarget);
    if (!fs.existsSync(resolved)) {
      broken.push(`${path.relative(process.cwd(), mdFile)} -> ${target}`);
    }
  }
}

if (broken.length > 0) {
  console.error("Broken local Markdown links detected:\n" + broken.join("\n"));
  process.exit(1);
}

console.log(`Link check passed: ${checkedCount} local links verified across ${mdFiles.length} Markdown files.`);
