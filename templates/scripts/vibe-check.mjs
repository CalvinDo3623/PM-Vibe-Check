#!/usr/bin/env node
// REQ-GOV-002, REQ-GOV-003
// Vibe Check governance enforcer.
// Reads vibe-check.config.json. Zero npm dependencies.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CWD = process.cwd();
const CONFIG_PATH = path.join(CWD, "vibe-check.config.json");
const WARN_ONLY = process.argv.includes("--warn-only");

// ---------- helpers ----------

function red(s) { return `\x1b[31m${s}\x1b[0m`; }
function yellow(s) { return `\x1b[33m${s}\x1b[0m`; }
function green(s) { return `\x1b[32m${s}\x1b[0m`; }
function gray(s) { return `\x1b[90m${s}\x1b[0m`; }
function bold(s) { return `\x1b[1m${s}\x1b[0m`; }

function fail(msg) {
  console.error(`\n${red("[vibe-check] FATAL:")} ${msg}\n`);
  process.exit(1);
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function fileExists(p) {
  try { fs.accessSync(p); return true; } catch { return false; }
}

function walk(dir, out = []) {
  if (!fileExists(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    if (["node_modules", ".next", ".git", "dist", "build", ".turbo"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// Simple glob matcher: supports `**` (any depth) and `*` (single segment)
function globToRegex(glob) {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "__DOUBLESTAR__")
    .replace(/\*/g, "[^/]*")
    .replace(/__DOUBLESTAR__/g, ".*");
  return new RegExp(`^${escaped}$`);
}

function expandGlobToRoot(glob) {
  // Strip trailing /** to get the directory root for walking
  return glob.replace(/\/\*\*$/, "").replace(/\*\*$/, "");
}

// ---------- load config ----------

if (!fileExists(CONFIG_PATH)) {
  fail(`Missing vibe-check.config.json at ${CONFIG_PATH}. Run init.mjs or copy templates/vibe-check.config.json.`);
}

let config;
try { config = readJson(CONFIG_PATH); }
catch (e) { fail(`vibe-check.config.json is not valid JSON: ${e.message}`); }

// ---------- validate doc presence ----------

const docs = config.docs || {};
for (const key of ["brd", "requirements", "traceability"]) {
  const p = path.join(CWD, docs[key]);
  if (!fileExists(p)) fail(`Missing required doc: ${docs[key]}`);
}

const reqIndexPath = path.join(CWD, config.requirements.indexPath);
if (!fileExists(reqIndexPath)) fail(`Missing ${config.requirements.indexPath}`);

const reqIndex = readJson(reqIndexPath);
const requirements = Array.isArray(reqIndex.requirements) ? reqIndex.requirements : [];
if (requirements.length === 0) fail("requirements-index.json has no requirements.");

const validReqIds = new Set(requirements.map(r => r.id).filter(Boolean));
const knownCategories = new Set([
  ...(config.requirements.categories || []),
  ...(reqIndex.categories || []),
]);

const reqIdRegex = new RegExp(config.requirements.idPattern || "^REQ-[A-Z]+-\\d{3}$");
const reqIdGlobalRegex = /\bREQ-[A-Z]+-\d{3}\b/g;

// ---------- discover enforcement files ----------

const enforceRoots = (config.enforcement.roots || []).map(g => path.join(CWD, expandGlobToRoot(g)));
const fileExts = config.enforcement.fileExtensions || [".ts", ".tsx", ".js", ".jsx"];

const enforceFiles = enforceRoots
  .flatMap(r => walk(r))
  .filter(f => fileExts.some(ext => f.endsWith(ext)));

// ---------- run checks ----------

const failures = [];
const warnings = [];

// Check 1 & 2: REQ tag presence + valid IDs
const missingTag = [];
const unknownIds = new Map();
const unknownCategories = new Map();

if (config.enforcement.requireReqTagPerFile !== false) {
  for (const f of enforceFiles) {
    const text = fs.readFileSync(f, "utf8");
    const matches = text.match(reqIdGlobalRegex) || [];

    if (matches.length === 0) { missingTag.push(f); continue; }

    for (const id of matches) {
      if (!validReqIds.has(id)) {
        const arr = unknownIds.get(id) || [];
        arr.push(f);
        unknownIds.set(id, arr);
      }
      if (config.checks?.requireKnownCategories) {
        const cat = id.split("-")[1];
        if (!knownCategories.has(cat)) {
          const arr = unknownCategories.get(cat) || [];
          arr.push(f);
          unknownCategories.set(cat, arr);
        }
      }
    }
  }
}

if (missingTag.length > 0) {
  failures.push({
    title: `Files missing REQ tags (${missingTag.length})`,
    items: missingTag.map(f => path.relative(CWD, f)),
  });
}

if (unknownIds.size > 0) {
  failures.push({
    title: `Unknown REQ IDs referenced in code (${unknownIds.size})`,
    items: [...unknownIds.entries()].map(([id, files]) =>
      `${id}  →  ${files.slice(0, 3).map(f => path.relative(CWD, f)).join(", ")}${files.length > 3 ? ` (+${files.length - 3})` : ""}`
    ),
  });
}

if (unknownCategories.size > 0) {
  failures.push({
    title: `Unknown REQ categories (${unknownCategories.size})`,
    items: [...unknownCategories.entries()].map(([cat, files]) =>
      `REQ-${cat}-* used but not in categories list  →  ${path.relative(CWD, files[0])}`
    ),
  });
}

// Check 3: Implemented requirements appear in Traceability
if (config.checks?.requireTraceabilityForImplemented !== false) {
  const traceText = fs.readFileSync(path.join(CWD, docs.traceability), "utf8");
  const implemented = requirements
    .filter(r => ["implemented", "active"].includes(String(r.status)))
    .map(r => r.id);
  const missingTrace = implemented.filter(id => !traceText.includes(id));
  if (missingTrace.length > 0) {
    failures.push({
      title: `Implemented/active requirements missing from Traceability.md (${missingTrace.length})`,
      items: missingTrace,
    });
  }
}

// Check 4: BRD inline status matches JSON
if (config.checks?.requireBrdJsonStatusMatch !== false) {
  const brdText = fs.readFileSync(path.join(CWD, docs.brd), "utf8");
  const brdLines = brdText.split("\n");
  const brdStatusMap = new Map();
  let currentReqId = null;
  const headingRegex = /^###\s+(REQ-[A-Z]+-\d{3})\b/;
  const statusLineRegex = /^Status:\s*(.+)$/i;

  for (const line of brdLines) {
    const hm = line.match(headingRegex);
    if (hm) { currentReqId = hm[1]; continue; }
    if (currentReqId) {
      const sm = line.match(statusLineRegex);
      if (sm) { brdStatusMap.set(currentReqId, sm[1].trim()); currentReqId = null; }
      if (/^#{1,3}\s/.test(line) && !hm) currentReqId = null;
    }
  }

  const norm = s => {
    const x = String(s).toLowerCase().trim();
    if (x.startsWith("implemented")) return "implemented";
    if (x === "not yet implemented" || x === "deferred" || x === "planned") return "not-implemented";
    if (x === "active") return "active";
    if (x === "in progress" || x === "in-progress") return "in-progress";
    if (x === "approved") return "approved";
    return x;
  };

  const jsonStatusMap = new Map(requirements.map(r => [r.id, r.status]));
  const mismatches = [];
  for (const [id, brdRaw] of brdStatusMap.entries()) {
    const jsonRaw = jsonStatusMap.get(id);
    if (!jsonRaw) continue;
    if (norm(brdRaw) !== norm(jsonRaw)) {
      mismatches.push(`${id}: BRD="${brdRaw}" vs JSON="${jsonRaw}"`);
    }
  }
  if (mismatches.length > 0) {
    warnings.push({
      title: `BRD/JSON status mismatches (${mismatches.length})`,
      items: mismatches,
    });
  }
}

// Check 5: Decision format
if (config.checks?.requireDecisionFormat !== false && fileExists(path.join(CWD, docs.decisions || ""))) {
  const decText = fs.readFileSync(path.join(CWD, docs.decisions), "utf8");
  const decHeadings = [...decText.matchAll(/^###\s+(DEC-\d{3})\b/gm)];
  const malformed = [];
  for (const m of decHeadings) {
    const id = m[1];
    // Extract the section for this DEC (until next ### or EOF)
    const start = m.index;
    const rest = decText.slice(start);
    const nextHeading = rest.slice(4).search(/^###\s/m);
    const section = nextHeading >= 0 ? rest.slice(0, nextHeading + 4) : rest;
    const required = ["Context", "Decision", "Consequences"];
    const missing = required.filter(field => !new RegExp(`\\*\\*${field}`, "i").test(section));
    if (missing.length > 0) {
      malformed.push(`${id}: missing ${missing.join(", ")}`);
    }
  }
  if (malformed.length > 0) {
    warnings.push({
      title: `Malformed DEC entries (${malformed.length})`,
      items: malformed,
    });
  }
}

// ---------- report ----------

console.log(bold("\nVibe Check") + gray(` (kit ${config.kitVersion || "1.0.0"})`));
console.log(gray(`Scanned ${enforceFiles.length} files in ${enforceRoots.length} root(s).`));

function printGroup(label, group, color) {
  console.log("\n" + color(bold(label)));
  for (const g of group) {
    console.log(color(`  ${g.title}:`));
    for (const item of g.items.slice(0, 25)) console.log(`    - ${item}`);
    if (g.items.length > 25) console.log(gray(`    ...and ${g.items.length - 25} more.`));
  }
}

if (failures.length === 0 && warnings.length === 0) {
  console.log(green("\n✅ All checks passed.\n"));
  process.exit(0);
}

if (failures.length > 0) printGroup("Errors", failures, red);
if (warnings.length > 0) printGroup("Warnings", warnings, yellow);

const errorCount = failures.reduce((n, g) => n + g.items.length, 0);
const warnCount = warnings.reduce((n, g) => n + g.items.length, 0);
console.log("\n" + bold(`Result: ${errorCount} error(s), ${warnCount} warning(s).`));

if (failures.length > 0 && !WARN_ONLY) {
  console.log(red("\nVibe check failed. Use --warn-only to convert failures to warnings.\n"));
  process.exit(1);
}

console.log(green("\nNo blocking failures.\n"));
process.exit(0);
