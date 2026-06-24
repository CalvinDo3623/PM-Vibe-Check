#!/usr/bin/env node
// REQ-GOV-002, REQ-GOV-003
// Vibe Check governance enforcer. Reads vibe-check.config.json.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CWD = process.cwd();
const CONFIG_PATH = path.join(CWD, "vibe-check.config.json");
const WARN_ONLY = process.argv.includes("--warn-only");
const SKIPPED_DIRECTORIES = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "build",
  ".turbo",
  "coverage",
]);

function red(value) { return `\x1b[31m${value}\x1b[0m`; }
function yellow(value) { return `\x1b[33m${value}\x1b[0m`; }
function green(value) { return `\x1b[32m${value}\x1b[0m`; }
function gray(value) { return `\x1b[90m${value}\x1b[0m`; }
function bold(value) { return `\x1b[1m${value}\x1b[0m`; }

function fail(message) {
  console.error(`\n${red("[vibe-check] FATAL:")} ${message}\n`);
  process.exit(1);
}

function fileExists(filePath) {
  try {
    fs.accessSync(filePath);
    return true;
  } catch {
    return false;
  }
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function normalizePath(filePath) {
  return filePath.replaceAll("\\", "/");
}

function walk(directory, output = []) {
  if (!fileExists(directory)) return output;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && SKIPPED_DIRECTORIES.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath, output);
    else output.push(fullPath);
  }
  return output;
}

function globToRegex(glob) {
  const normalized = normalizePath(glob);
  const escaped = normalized
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "__DOUBLESTAR__")
    .replace(/\*/g, "[^/]*")
    .replace(/__DOUBLESTAR__/g, ".*");
  return new RegExp(`^${escaped}$`);
}

function rootBeforeWildcard(glob) {
  const normalized = normalizePath(glob);
  const wildcardIndex = normalized.search(/\*/);
  const prefix = wildcardIndex === -1 ? normalized : normalized.slice(0, wildcardIndex);
  return prefix.replace(/\/+$/, "") || ".";
}

function severity(config, key, legacyToggle, defaultSeverity = "warning") {
  const configured = config.checks?.[key];
  if (["error", "warning", "off"].includes(configured)) return configured;
  if (config.checks?.[legacyToggle] === false) return "off";
  return defaultSeverity;
}

function parseTraceabilityRows(markdown, idRegex) {
  const rowsByRequirement = new Map();
  for (const line of markdown.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || /^\|\s*-/.test(trimmed)) continue;
    const cells = trimmed
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    const id = cells[0]?.match(idRegex)?.[0];
    if (!id) continue;
    const paths = new Set(
      [...trimmed.matchAll(/`([^`]+)`/g)].map((match) => normalizePath(match[1])),
    );
    if (!rowsByRequirement.has(id)) rowsByRequirement.set(id, new Set());
    for (const sourcePath of paths) rowsByRequirement.get(id).add(sourcePath);
  }
  return rowsByRequirement;
}

if (!fileExists(CONFIG_PATH)) {
  fail(`Missing vibe-check.config.json at ${CONFIG_PATH}. Run init.mjs or copy the template.`);
}

let config;
try {
  config = readJson(CONFIG_PATH);
} catch (error) {
  fail(`vibe-check.config.json is not valid JSON: ${error.message}`);
}

const failures = [];
const warnings = [];

function report(message, level = "error") {
  if (level === "off") return;
  (level === "warning" ? warnings : failures).push(message);
}

const docs = config.docs || {};
for (const key of ["brd", "requirements", "traceability"]) {
  if (!docs[key]) {
    report(`Missing required docs.${key} configuration`);
    continue;
  }
  if (!fileExists(path.join(CWD, docs[key]))) {
    report(`Missing required document: ${docs[key]}`);
  }
}

for (const key of ["prd", "decisions", "outOfScope", "accessibilityChecklist"]) {
  if (docs[key] && config.checks?.requireConfiguredDocs !== false) {
    if (!fileExists(path.join(CWD, docs[key]))) {
      report(`Configured document does not exist: ${docs[key]}`);
    }
  }
}

const indexRelativePath = config.requirements?.indexPath;
if (!indexRelativePath) fail("Missing requirements.indexPath in vibe-check.config.json.");
const indexPath = path.join(CWD, indexRelativePath);
if (!fileExists(indexPath)) fail(`Missing ${indexRelativePath}`);

let requirementIndex;
try {
  requirementIndex = readJson(indexPath);
} catch (error) {
  fail(`${indexRelativePath} is not valid JSON: ${error.message}`);
}

const requirements = Array.isArray(requirementIndex.requirements)
  ? requirementIndex.requirements
  : [];
if (requirements.length === 0) fail("requirements-index.json has no requirements.");

const configuredPattern = config.requirements?.idPattern || "^REQ-[A-Z]+-\\d{3}$";
let exactIdRegex;
let globalIdRegex;
try {
  exactIdRegex = new RegExp(configuredPattern);
  const globalPattern = configuredPattern.replace(/^\^/, "").replace(/\$$/, "");
  globalIdRegex = new RegExp(globalPattern, "g");
} catch (error) {
  fail(`requirements.idPattern is not a valid regular expression: ${error.message}`);
}

const knownCategories = new Set([
  ...(config.requirements?.categories || []),
  ...(requirementIndex.categories || []),
]);
const validStatuses = new Set(
  config.requirements?.validStatuses || [
    "planned",
    "approved",
    "in-progress",
    "implemented",
    "active",
    "complete",
    "retired",
    "deferred",
  ],
);
const requiredRegistryFields = config.requirements?.requiredFields || [
  "id",
  "title",
  "status",
  "category",
];

const requirementsById = new Map();
for (const requirement of requirements) {
  for (const field of requiredRegistryFields) {
    if (
      requirement[field] === undefined ||
      requirement[field] === null ||
      requirement[field] === ""
    ) {
      report(`Requirement ${requirement.id || "(unknown)"} is missing ${field}`);
    }
  }

  if (!exactIdRegex.test(requirement.id || "")) {
    report(`Requirement has invalid ID: ${requirement.id || "(missing)"}`);
  }
  if (requirementsById.has(requirement.id)) {
    report(`Duplicate requirement ID: ${requirement.id}`);
  }
  requirementsById.set(requirement.id, requirement);

  if (requirement.status && !validStatuses.has(requirement.status)) {
    report(`Requirement ${requirement.id} has unsupported status: ${requirement.status}`);
  }
  if (
    config.checks?.requireKnownCategories !== false &&
    requirement.category &&
    !knownCategories.has(requirement.category)
  ) {
    report(`Requirement ${requirement.id} uses unknown category: ${requirement.category}`);
  }
  if (
    config.checks?.requireSourceFilesExist &&
    requirement.sourceFile &&
    !fileExists(path.join(CWD, requirement.sourceFile))
  ) {
    report(
      `Requirement ${requirement.id} points to missing source file: ${requirement.sourceFile}`,
    );
  }
}

const roots = config.enforcement?.roots || [];
const fileExtensions = config.enforcement?.fileExtensions || [".ts", ".tsx", ".js", ".jsx"];
const rootPatterns = roots.map(globToRegex);
const enforceFiles = [
  ...new Set(
    roots.flatMap((glob) =>
      walk(path.join(CWD, rootBeforeWildcard(glob))).filter((filePath) => {
        const relativePath = normalizePath(path.relative(CWD, filePath));
        return (
          fileExtensions.some((extension) => relativePath.endsWith(extension)) &&
          rootPatterns.some((pattern) => pattern.test(relativePath))
        );
      }),
    ),
  ),
];

const emptyRootsSeverity = severity(
  config,
  "emptyEnforcementSeverity",
  "allowEmptyEnforcement",
  "warning",
);
if (roots.length === 0) {
  report("No enforcement roots are configured", emptyRootsSeverity);
} else if (enforceFiles.length === 0) {
  report(
    `No source files matched the configured enforcement roots: ${roots.join(", ")}`,
    emptyRootsSeverity,
  );
}

const requirementIdsInCode = new Set();
const traceabilityPath = path.join(CWD, docs.traceability || "");
const traceabilityText = fileExists(traceabilityPath) ? readText(traceabilityPath) : "";
const traceabilityRows = parseTraceabilityRows(traceabilityText, exactIdRegex);

for (const filePath of enforceFiles) {
  const relativePath = normalizePath(path.relative(CWD, filePath));
  const content = readText(filePath);
  const ids = [...new Set(content.match(globalIdRegex) || [])];

  if (config.enforcement?.requireReqTagPerFile !== false && ids.length === 0) {
    report(`Source file is missing a requirement tag: ${relativePath}`);
  }

  for (const id of ids) {
    requirementIdsInCode.add(id);
    if (!requirementsById.has(id)) {
      report(`Source file ${relativePath} uses unknown requirement ID ${id}`);
    }
  }

  if (
    config.checks?.requireSourceTraceability &&
    ![...traceabilityRows.values()].some((paths) => paths.has(relativePath))
  ) {
    report(`Source file is missing from Traceability.md: ${relativePath}`);
  } else if (
    config.checks?.requireSourceTraceability &&
    ids.length > 0 &&
    !ids.some((id) => traceabilityRows.get(id)?.has(relativePath))
  ) {
    report(
      `Traceability.md maps ${relativePath}, but not on a row for its requirement tag(s): ${ids.join(", ")}`,
    );
  }
}

if (config.checks?.requireTraceabilityForImplemented !== false) {
  const implementedStatuses = new Set(
    config.requirements?.implementedStatuses || [
      "implemented",
      "active",
      "complete",
    ],
  );
  for (const requirement of requirements) {
    const mappedPaths = traceabilityRows.get(requirement.id);
    if (implementedStatuses.has(requirement.status) && !mappedPaths) {
      report(`Implemented requirement is missing from Traceability.md: ${requirement.id}`);
    }
    if (
      config.checks?.requirePrimarySourceTraceability &&
      implementedStatuses.has(requirement.status) &&
      requirement.sourceFile &&
      !mappedPaths?.has(normalizePath(requirement.sourceFile))
    ) {
      report(
        `Traceability.md does not map ${requirement.id} to ${requirement.sourceFile}`,
      );
    }
  }
}

if (config.checks?.requireRequirementHeadings) {
  const requirementsText = readText(path.join(CWD, docs.requirements));
  for (const requirement of requirements) {
    const headingPatterns = [
      `### ${requirement.id}: ${requirement.title}`,
      `### ${requirement.id} — ${requirement.title}`,
      `### ${requirement.id} - ${requirement.title}`,
    ];
    if (!headingPatterns.some((heading) => requirementsText.includes(heading))) {
      report(
        `REQUIREMENTS.md is missing a title-aligned heading for ${requirement.id}: ${requirement.title}`,
      );
    }
  }
}

const statusSeverity = severity(
  config,
  "brdJsonStatusSeverity",
  "requireBrdJsonStatusMatch",
);
if (statusSeverity !== "off") {
  const brdText = readText(path.join(CWD, docs.brd));
  const lines = brdText.split("\n");
  const statusById = new Map();
  let currentId = null;
  const headingRegex = new RegExp(`^###\\s+(${configuredPattern.replace(/^\^/, "").replace(/\$$/, "")})\\b`);

  for (const line of lines) {
    const headingMatch = line.match(headingRegex);
    if (headingMatch) {
      currentId = headingMatch[1];
      continue;
    }
    if (currentId) {
      const statusMatch = line.match(/^\*?\*?Status:\*?\*?\s*(.+)$/i);
      if (statusMatch) {
        statusById.set(currentId, statusMatch[1].trim());
        currentId = null;
      } else if (/^#{1,3}\s/.test(line)) {
        currentId = null;
      }
    }
  }

  const normalizeStatus = (value) => {
    const normalized = String(value).toLowerCase().trim();
    if (normalized.startsWith("implemented")) return "implemented";
    if (["not yet implemented", "deferred", "planned"].includes(normalized)) {
      return "planned";
    }
    if (normalized === "in progress") return "in-progress";
    return normalized;
  };

  for (const [id, brdStatus] of statusById) {
    const registryStatus = requirementsById.get(id)?.status;
    if (registryStatus && normalizeStatus(brdStatus) !== normalizeStatus(registryStatus)) {
      report(
        `${id} status differs: BRD="${brdStatus}", registry="${registryStatus}"`,
        statusSeverity,
      );
    }
  }
}

const decisionSeverity = severity(
  config,
  "decisionFormatSeverity",
  "requireDecisionFormat",
);
if (decisionSeverity !== "off" && docs.decisions) {
  const decisionPath = path.join(CWD, docs.decisions);
  if (fileExists(decisionPath)) {
    const decisionText = readText(decisionPath);
    const headings = [...decisionText.matchAll(/^#{2,3}\s+(DEC-\d{3})\b/gm)];
    for (const heading of headings) {
      const remainingText = decisionText.slice(heading.index);
      const nextHeadingOffset = remainingText.slice(4).search(/^#{2,3}\s+DEC-\d{3}\b/m);
      const section =
        nextHeadingOffset >= 0
          ? remainingText.slice(0, nextHeadingOffset + 4)
          : remainingText;
      const missing = ["Context", "Decision", "Consequences"].filter(
        (field) => !new RegExp(`\\*\\*${field}:?\\*?\\*?`, "i").test(section),
      );
      if (missing.length > 0) {
        report(
          `${heading[1]} is missing decision fields: ${missing.join(", ")}`,
          decisionSeverity,
        );
      }
    }
  }
}

const outOfScopeSeverity = severity(
  config,
  "outOfScopeFormatSeverity",
  "requireOutOfScopeFormat",
  "off",
);
if (outOfScopeSeverity !== "off" && docs.outOfScope) {
  const outOfScopePath = path.join(CWD, docs.outOfScope);
  if (fileExists(outOfScopePath)) {
    const rows = readText(outOfScopePath)
      .split("\n")
      .filter((line) => line.trim().startsWith("|"));

    for (const row of rows) {
      if (
        /Date\s*\|\s*Request/i.test(row) ||
        /^\|\s*-/.test(row) ||
        /TODO|YYYY-MM-DD/i.test(row)
      ) {
        continue;
      }
      const cells = row
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());
      if (cells.length < 4) {
        report(`Out-of-Scope row has fewer than four columns: ${row}`, outOfScopeSeverity);
        continue;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[0])) {
        report(`Out-of-Scope row has invalid date: ${row}`, outOfScopeSeverity);
      }
      if (!cells[1] || !cells[2]) {
        report(`Out-of-Scope row requires request and reasoning: ${row}`, outOfScopeSeverity);
      }
    }
  }
}

console.log(bold("\nVibe Check") + gray(` (kit ${config.kitVersion || "unknown"})`));
console.log(gray(`Scanned ${enforceFiles.length} files across ${roots.length} configured root(s).`));
console.log(gray(`Loaded ${requirements.length} requirements from ${indexRelativePath}.`));

function printGroup(label, entries, color) {
  if (entries.length === 0) return;
  console.log("\n" + color(bold(`${label} (${entries.length})`)));
  for (const entry of entries.slice(0, 50)) console.log(`  - ${entry}`);
  if (entries.length > 50) console.log(gray(`  ...and ${entries.length - 50} more.`));
}

printGroup("Errors", failures, red);
printGroup("Warnings", warnings, yellow);

if (failures.length > 0 && !WARN_ONLY) {
  console.log(red(`\nVibe check failed with ${failures.length} error(s).\n`));
  process.exit(1);
}

if (failures.length > 0 && WARN_ONLY) {
  console.log(yellow(`\nWarn-only mode: ${failures.length} error(s) were not blocking.\n`));
  process.exit(0);
}

if (warnings.length > 0) {
  console.log(green("\nNo blocking failures.\n"));
  process.exit(0);
}

console.log(green("\nAll checks passed.\n"));
