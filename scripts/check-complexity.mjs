import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const MAX_FILE_LINES = 180;
const MAX_FUNCTION_LINES = 40;
const SRC_ROOT = path.resolve("src");

function collectSourceFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
      files.push(fullPath);
    }
  }
  return files;
}

function getFunctionName(node) {
  if (ts.isFunctionDeclaration(node) && node.name) return node.name.text;
  if (ts.isMethodDeclaration(node) && node.name) return node.name.getText();
  if ((ts.isArrowFunction(node) || ts.isFunctionExpression(node)) && ts.isVariableDeclaration(node.parent)) {
    return node.parent.name.getText();
  }
  return "<anonymous>";
}

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  const violations = [];
  const relPath = path.relative(process.cwd(), filePath);

  if (lines.length > MAX_FILE_LINES) {
    violations.push(`${relPath}: ${lines.length} lines exceeds max ${MAX_FILE_LINES} lines`);
  }

  const scriptKind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, scriptKind);

  function visit(node) {
    const isFunc =
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node);

    if (isFunc && node.body) {
      const start = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line;
      const end = sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line;
      const funcLines = end - start + 1;
      if (funcLines > MAX_FUNCTION_LINES) {
        violations.push(
          `${relPath}:${start + 1} (${getFunctionName(node)}): ${funcLines} lines exceeds max ${MAX_FUNCTION_LINES} lines`,
        );
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return violations;
}

const files = collectSourceFiles(SRC_ROOT);
const allViolations = files.flatMap(checkFile);

if (allViolations.length > 0) {
  console.error("Complexity gate failed:\n" + allViolations.join("\n"));
  process.exit(1);
}

console.log(`Complexity check passed across ${files.length} files (max ${MAX_FILE_LINES} lines/file, ${MAX_FUNCTION_LINES} lines/function).`);
