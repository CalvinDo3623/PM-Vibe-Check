#!/usr/bin/env node
// Vibe Check — interactive and config-driven bootstrap
// Usage: from inside your project folder, run `node /path/to/vibe-check/init.mjs`

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import process, { stdin, stdout } from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = __dirname;
const TEMPLATES = path.join(KIT_ROOT, "templates");
const args = process.argv.slice(2);

function argumentValue(name) {
  const index = args.indexOf(name);
  if (index === -1) return null;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) {
    console.error(`\n❌ ${name} requires a value.\n`);
    process.exit(1);
  }
  return value;
}

const configArgument = argumentValue("--config");
const targetArgument = argumentValue("--target");
const TARGET = path.resolve(targetArgument || process.cwd());

if (TARGET === KIT_ROOT) {
  console.error("\n❌ Run init.mjs from INSIDE your project folder, not from the kit folder.\n");
  console.error("   Example:  cd my-project && node /path/to/vibe-check/init.mjs\n");
  process.exit(1);
}

if (!fs.existsSync(TEMPLATES)) {
  console.error(`\n❌ Cannot find templates folder at ${TEMPLATES}\n`);
  process.exit(1);
}

let suppliedAnswers = null;
if (configArgument) {
  const answersPath = path.resolve(process.cwd(), configArgument);
  try {
    suppliedAnswers = JSON.parse(fs.readFileSync(answersPath, "utf8"));
  } catch (error) {
    console.error(`\n❌ Cannot read bootstrap config ${answersPath}: ${error.message}\n`);
    process.exit(1);
  }
}

const pipedAnswers =
  !suppliedAnswers && !stdin.isTTY
    ? fs.readFileSync(0, "utf8").split(/\r?\n/)
    : null;
const rl = suppliedAnswers || pipedAnswers
  ? null
  : readline.createInterface({ input: stdin, output: stdout });

async function ask(question, def) {
  const suffix = def ? ` [${def}]` : "";
  if (pipedAnswers) {
    const answer = (pipedAnswers.shift() || "").trim();
    stdout.write(`${question}${suffix}: ${answer}\n`);
    return answer || def || "";
  }
  if (!rl) return def || "";
  const answer = (await rl.question(`${question}${suffix}: `)).trim();
  return answer || def || "";
}

async function askYN(question, def = "y") {
  const a = (await ask(question + " (y/n)", def)).toLowerCase();
  return a.startsWith("y");
}

function configured(key, fallback) {
  return suppliedAnswers?.[key] ?? fallback;
}

function configuredList(key, fallback) {
  const value = configured(key, fallback);
  if (Array.isArray(value)) return value.map(String).map(item => item.trim()).filter(Boolean);
  return String(value || "")
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);
}

function configuredBoolean(key, fallback) {
  const value = configured(key, fallback);
  if (typeof value === "boolean") return value;
  return String(value).toLowerCase().startsWith("y");
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyAndReplace(src, dest, replacements) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let text = fs.readFileSync(src, "utf8");
  for (const [k, v] of Object.entries(replacements)) {
    text = text.replaceAll(`{{${k}}}`, v);
  }
  fs.writeFileSync(dest, text, "utf8");
}

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, base, out);
    else out.push({ full, rel: path.relative(base, full) });
  }
  return out;
}

console.log("\n🌀 Vibe Check — bootstrap\n");
console.log(`Target project: ${TARGET}\n`);

const projectName = suppliedAnswers
  ? String(configured("projectName", path.basename(TARGET)))
  : await ask("Project name", path.basename(TARGET));
const projectType = suppliedAnswers
  ? String(configured("projectType", "prototype"))
  : await ask("Project type (prototype/internal-tool/other)", "prototype");
const roots = suppliedAnswers
  ? configuredList("enforcementRoots", ["src/**"])
  : configuredList(
      "enforcementRoots",
      await ask("Enforcement roots (comma-separated globs)", "src/**"),
    );
const extraCategories = suppliedAnswers
  ? configuredList("extraCategories", [])
  : configuredList(
      "extraCategories",
      await ask("Extra REQ categories beyond GOV,UX (comma-separated, blank for none)", ""),
    );
const enforcementMode = suppliedAnswers
  ? String(configured("enforcementMode", "build"))
  : await ask("Enforcement mode (manual/build/strict)", "build");

if (!["manual", "build", "strict"].includes(enforcementMode)) {
  console.error(`\n❌ Unsupported enforcement mode: ${enforcementMode}\n`);
  process.exit(1);
}
if (roots.length === 0) {
  console.error("\n❌ At least one enforcement root is required.\n");
  process.exit(1);
}

if (!suppliedAnswers) console.log("\nWhich AI agent files should be installed?");
const installCopilot = suppliedAnswers
  ? configuredBoolean("installCopilot", true)
  : await askYN("  GitHub Copilot (.github/copilot-instructions.md)", "y");
const installCursor = suppliedAnswers
  ? configuredBoolean("installCursor", false)
  : await askYN("  Cursor (.cursorrules)", "n");
const installClaude = suppliedAnswers
  ? configuredBoolean("installClaude", false)
  : await askYN("  Claude Code (CLAUDE.md)", "n");
const installAgents = suppliedAnswers
  ? configuredBoolean("installAgents", false)
  : await askYN("  Cross-tool AGENTS.md", "n");
const installWorkflow = suppliedAnswers
  ? configuredBoolean("installWorkflow", true)
  : await askYN("\nInstall GitHub Action workflow?", "y");
const installHusky = suppliedAnswers
  ? configuredBoolean("installHusky", false)
  : await askYN(
      "Install husky pre-commit hook (you'll need to run `npx husky init` after)?",
      "n",
    );
const overwriteAll = suppliedAnswers
  ? configuredBoolean("overwrite", false)
  : await askYN("\nIf any files already exist, overwrite them?", "n");

if (rl) await rl.close();

// Build category list
const categories = [...new Set(["GOV", "UX", ...extraCategories])];

const replacements = {
  PROJECT_NAME: projectName,
  PROJECT_TYPE: projectType,
  TODAY: new Date().toISOString().slice(0, 10),
};

// ---------- file plan ----------

const allTemplateFiles = walk(TEMPLATES);

// Filter based on user choices
const filtered = allTemplateFiles.filter(({ rel }) => {
  const norm = rel.replace(/\\/g, "/");
  // Generated after prompts so the user's roots/categories are never overwritten
  // by the default template.
  if (norm === "vibe-check.config.json") return false;
  if (norm === ".github/copilot-instructions.md" && !installCopilot) return false;
  if (norm === ".cursorrules" && !installCursor) return false;
  if (norm === "CLAUDE.md" && !installClaude) return false;
  if (norm === "AGENTS.md" && !installAgents) return false;
  if (norm === ".github/workflows/vibe-check.yml" && !installWorkflow) return false;
  if (norm.startsWith(".husky/") && !installHusky) return false;
  return true;
});

// ---------- copy ----------

let copied = 0, skipped = 0;
const isText = f => /\.(md|json|ya?ml|js|mjs|cjs|ts|tsx|html|css|sh)$/i.test(f) ||
                    f.endsWith(".cursorrules") || f.endsWith("pre-commit");

for (const { full, rel } of filtered) {
  const dest = path.join(TARGET, rel);
  if (fs.existsSync(dest) && !overwriteAll) {
    console.log(`  skip   ${rel}  (exists)`);
    skipped++;
    continue;
  }
  if (isText(rel)) copyAndReplace(full, dest, replacements);
  else copyFile(full, dest);
  console.log(`  write  ${rel}`);
  copied++;
}

// ---------- generate config ----------

const configPath = path.join(TARGET, "vibe-check.config.json");
if (!fs.existsSync(configPath) || overwriteAll) {
  const config = {
    kitVersion: "1.1.0",
    enforcement: {
      roots,
      fileExtensions: [".ts", ".tsx", ".js", ".jsx"],
      requireReqTagPerFile: true,
    },
    requirements: {
      indexPath: "docs/requirements-index.json",
      categories,
      idPattern: "^REQ-[A-Z]+-\\d{3}$",
      requiredFields: ["id", "title", "status", "category"],
      implementedStatuses: ["implemented", "active", "complete"],
    },
    docs: {
      brd: "docs/BRD.md",
      prd: "docs/PRD.md",
      requirements: "docs/REQUIREMENTS.md",
      traceability: "docs/Traceability.md",
      decisions: "docs/Decisions.md",
      outOfScope: "docs/Out-of-Scope.md",
      accessibilityChecklist: "docs/Accessibility-Checklist.md",
    },
    checks: {
      requireConfiguredDocs: true,
      requireTraceabilityForImplemented: true,
      requireSourceTraceability: true,
      requirePrimarySourceTraceability: true,
      requireSourceFilesExist: true,
      requireRequirementHeadings: true,
      requireBrdJsonStatusMatch: true,
      brdJsonStatusSeverity: "error",
      requireDecisionFormat: true,
      decisionFormatSeverity: "error",
      requireOutOfScopeFormat: true,
      outOfScopeFormatSeverity: "error",
      emptyEnforcementSeverity: "warning",
      requireKnownCategories: true,
    },
  };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  console.log(`  write  vibe-check.config.json`);
  copied++;
}

// ---------- update requirements-index.json categories ----------

const reqIndexPath = path.join(TARGET, "docs", "requirements-index.json");
if (fs.existsSync(reqIndexPath)) {
  try {
    const idx = JSON.parse(fs.readFileSync(reqIndexPath, "utf8"));
    idx.categories = categories;
    fs.writeFileSync(reqIndexPath, JSON.stringify(idx, null, 2) + "\n", "utf8");
  } catch { /* ignore */ }
}

// ---------- update package.json (if present) ----------

const pkgPath = path.join(TARGET, "package.json");
if (fs.existsSync(pkgPath)) {
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    pkg.scripts = pkg.scripts || {};

    pkg.scripts["vibe-check"] ||= "node scripts/vibe-check.mjs";

    const prependGovernance = scriptName => {
      const existing = pkg.scripts[scriptName];
      if (!existing || existing.includes("vibe-check")) return;
      pkg.scripts[scriptName] = `npm run vibe-check && ${existing}`;
    };

    if (enforcementMode === "build" || enforcementMode === "strict") {
      prependGovernance("build");
    }
    if (enforcementMode === "strict") {
      prependGovernance("dev");
      prependGovernance("type-check");
      prependGovernance("test");
    }

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
    console.log(`  patch  package.json  (enforcement mode: ${enforcementMode})`);
  } catch (e) {
    console.log(`  warn   could not patch package.json: ${e.message}`);
  }
}

// ---------- next steps ----------

console.log(`\n✅ Done. ${copied} file(s) written, ${skipped} skipped.\n`);
console.log("Next steps:");
console.log("  1. Open docs/BRD.md and write your project intent.");
console.log("  2. Add your first project-specific REQ to docs/requirements-index.json.");
console.log("  3. Open your AI coding tool — it will pick up the contract automatically.");
console.log("  4. Run `node scripts/vibe-check.mjs` to verify.");
console.log(`  5. Enforcement mode installed: ${enforcementMode}.`);
if (installHusky) {
  console.log("  6. Install husky: `npm install --save-dev husky && npx husky init`");
}
console.log("");
