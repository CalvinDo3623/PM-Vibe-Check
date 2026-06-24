# Rebuild Prompt — Vibe Check for AI PMs

> Paste this entire prompt into a fresh Copilot / Claude / Cursor chat to regenerate the kit from scratch on a different machine. The output should be functionally identical to v1.1.0.

---

## Prompt to paste

```
Build a project called "Vibe Check for AI PMs" — a drop-in governance starter
kit for product managers prototyping software with AI coding agents (GitHub
Copilot, Cursor, Claude Code). The kit must be MIT-licensed, stack-agnostic,
zero-runtime-dependency, and shareable as a public GitHub repository.

== POSITIONING ==

Tagline: "Vibe coding gets you a prototype. This keeps your agent honest while
you build it."

The kit solves the "vibe coding tax" — when AI agents drift from intent, add
unrequested behaviors, ignore accessibility, and leave no audit trail. It does
this through three layers:

  1. Agent contract — instruction files that tell AI agents the rules
  2. Living docs — markdown source-of-truth that stays in sync with code
  3. Build-time enforcement — a Node script that fails the build on drift

Tone: friendly, opinionated, "starter not gospel." Explicitly invite users to
fork and customize.

== FOLDER STRUCTURE ==

vibe-check/
├── README.md                          (public-facing, hook + install)
├── LICENSE                            (MIT)
├── CHANGELOG.md                       (1.0.0 and 1.1.0 entries)
├── manifest.json                      (name, version 1.1.0, schemaVersion 1)
├── init.mjs                           (interactive/config-driven bootstrap, zero deps)
├── package.json                       (runs the self-test)
├── tests/self-test.mjs                (end-to-end regression test)
├── REBUILD-PROMPT.md                  (this prompt)
├── docs/
│   ├── PHILOSOPHY.md                  (why living BRD + agent contract)
│   ├── INSTALL.md                     (Path A manual + Path B script)
│   ├── CUSTOMIZING.md                 (extend, swap, strip)
│   ├── EXAMPLES.md                    (5 worked scenarios using fictional
│                                       "Acme Pulse" survey app)
│   └── PROMPT-LIBRARY.md              (how to use the prompts)
└── templates/                         (gets copied INTO user projects)
    ├── .github/
    │   ├── copilot-instructions.md    (full agent contract,
    │                                   {{PROJECT_NAME}} placeholders)
    │   ├── prompts/
    │   │   ├── new-feature.prompt.md
    │   │   ├── scope-override.prompt.md
    │   │   ├── audit-traceability.prompt.md
    │   │   └── accessibility-review.prompt.md
    │   └── workflows/vibe-check.yml   (GH Action: runs node scripts/vibe-check.mjs)
    ├── AGENTS.md                      (cross-tool, identical content)
    ├── CLAUDE.md                      (Claude Code, identical content)
    ├── .cursorrules                   (Cursor, identical content)
    ├── .husky/pre-commit              (calls vibe-check.mjs)
    ├── vibe-check.config.json         (default config — see SCHEMA below)
    ├── scripts/vibe-check.mjs         (the enforcer — see CHECKS below)
    └── docs/
        ├── BRD.md
        ├── PRD.md
        ├── REQUIREMENTS.md
        ├── Traceability.md
        ├── Decisions.md
        ├── Out-of-Scope.md
        ├── Accessibility-Checklist.md (WCAG 2.1 AA)
        ├── Functional-Requirements-Handoff.md
        └── requirements-index.json    (seeded with REQ-GOV-001/002/003,
                                        REQ-UX-001/002)

== AGENT CONTRACT (copilot-instructions.md and equivalents) ==

Six numbered sections:

  1. BRD-First Rule. Agent MUST read docs/BRD.md, docs/PRD.md,
     docs/REQUIREMENTS.md, and docs/requirements-index.json before implementing. If no REQ covers the
     request, push back. Offer scope override or log to Out-of-Scope.md.
     Linked: REQ-GOV-001.

  2. Requirement IDs Mandatory. Every entry-point file must include
     // REQ-CATEGORY-NNN comment. Categories must exist in
     requirements-index.json. Do not invent categories. Linked: REQ-GOV-003.

  3. Scope Override Protocol. When user explicitly overrides scope, update ALL
     of these BEFORE writing code:
       a. requirements-index.json (add new REQ object)
       b. BRD.md (table row + Scope Changes log entry)
       c. PRD.md (product workflow when user-visible)
       d. REQUIREMENTS.md (engineering detail)
       e. Traceability.md (exact file mapping)
       f. Decisions.md (DEC entry if architectural)
     Confirm with user. THEN implement. Linked: REQ-GOV-002.

  4. Definition of Done. REQ tags present, Traceability updated, status
     accurate, accessibility verified, vibe-check.mjs exits 0.

  5. Project Constraints. Project type {{PROJECT_TYPE}}; no external network
     without REQ; no persistence beyond runtime unless REQ allows; WCAG 2.1 AA;
     avoid overengineering.

  6. When in Doubt. Ask. Pushing back is correct. Silent implementation is not.

The same content appears in AGENTS.md, CLAUDE.md, and .cursorrules (slightly
condensed for those formats). All four files use {{PROJECT_NAME}} and
{{PROJECT_TYPE}} placeholders.

== ENFORCER (scripts/vibe-check.mjs) ==

Pure Node.js (zero npm dependencies). Reads vibe-check.config.json from cwd.
Exits 1 on failure, 0 on success. Supports --warn-only flag to convert
failures to warnings.

Performs configurable checks for:

  - Requirement tags on every enforced source file
  - Registered IDs, categories, statuses, required registry fields, and duplicates
  - Exact configured ID pattern during source scanning
  - Existing registered primary source files
  - Implemented requirement and exact source mappings on the correct Traceability.md row
  - Registry title alignment with REQUIREMENTS.md headings
  - BRD status alignment with requirements-index.json
  - DEC-NNN Context / Decision / Consequences format
  - Out-of-Scope date and reasoning format
  - Empty enforcement scans at configurable error/warning/off severity

Output: ANSI-colored grouped report (errors red, warnings yellow, summary
counts at end). Skip noisy folders (node_modules, .next, .git, dist, build).
Glob support: `**` (any depth) and `*` (single segment).

== CONFIG SCHEMA (vibe-check.config.json) ==

{
  "kitVersion": "1.1.0",
  "enforcement": {
    "roots": ["src/**"],
    "fileExtensions": [".ts",".tsx",".js",".jsx"],
    "requireReqTagPerFile": true
  },
  "requirements": {
    "indexPath": "docs/requirements-index.json",
    "categories": ["GOV","UX"],
    "idPattern": "^REQ-[A-Z]+-\\d{3}$",
    "requiredFields": ["id","title","status","category"],
    "implementedStatuses": ["implemented","active","complete"]
  },
  "docs": {
    "brd": "docs/BRD.md",
    "prd": "docs/PRD.md",
    "requirements": "docs/REQUIREMENTS.md",
    "traceability": "docs/Traceability.md",
    "decisions": "docs/Decisions.md",
    "outOfScope": "docs/Out-of-Scope.md",
    "accessibilityChecklist": "docs/Accessibility-Checklist.md"
  },
  "checks": {
    "requireConfiguredDocs": true,
    "requireTraceabilityForImplemented": true,
    "requireSourceTraceability": true,
    "requirePrimarySourceTraceability": true,
    "requireSourceFilesExist": true,
    "requireRequirementHeadings": true,
    "requireBrdJsonStatusMatch": true,
    "brdJsonStatusSeverity": "error",
    "requireDecisionFormat": true,
    "decisionFormatSeverity": "error",
    "requireOutOfScopeFormat": true,
    "outOfScopeFormatSeverity": "error",
    "emptyEnforcementSeverity": "warning",
    "requireKnownCategories": true
  }
}

== requirements-index.json SEEDED CONTENT ==

{
  "schemaVersion": 1,
  "kitVersion": "1.1.0",
  "categories": ["GOV","UX"],
  "requirements": [
    { "id":"REQ-GOV-001", "title":"BRD-First Rule",
      "status":"active", "category":"GOV",
      "summary":"Agent must read BRD/REQUIREMENTS/index before implementing." },
    { "id":"REQ-GOV-002", "title":"Scope Override Protocol",
      "status":"active", "category":"GOV",
      "summary":"Out-of-scope additions require updating 5 governance docs before code." },
    { "id":"REQ-GOV-003", "title":"REQ-Tag Required for Code Changes",
      "status":"active", "category":"GOV",
      "summary":"Every enforced source file must reference at least one valid REQ ID." },
    { "id":"REQ-UX-001", "title":"Clean UI baseline",
      "status":"active", "category":"UX",
      "summary":"Visual polish required across all user-facing surfaces." },
    { "id":"REQ-UX-002", "title":"WCAG 2.1 AA accessibility target",
      "status":"active", "category":"UX",
      "summary":"All UI-touching changes verified against Accessibility-Checklist.md." }
  ]
}

== init.mjs BEHAVIOR ==

Interactive or config-driven bootstrap (Node 18+, no runtime deps).

  - Detects target = process.cwd(), or accepts `--target`.
  - Accepts `--config path/to/answers.json` for repeatable non-interactive setup.
  - Accepts piped newline-delimited answers without terminating between prompts.
  - Prompts: project name (default = folder name), project type (default
    "prototype"), enforcement roots (comma-separated globs, default "src/**"),
    extra REQ categories (comma-separated, default empty), and enforcement mode
    (manual/build/strict).
  - For each agent file (Copilot, Cursor, Claude, AGENTS) asks y/n.
  - Asks y/n for: GH Action workflow, husky pre-commit, overwrite existing.
  - Walks templates/, copies to target with placeholder substitution
    ({{PROJECT_NAME}}, {{PROJECT_TYPE}}, {{TODAY}}).
  - Generates vibe-check.config.json from answers.
  - Updates docs/requirements-index.json categories array if present.
  - Patches package.json if present: always adds "vibe-check"; build mode also
    gates build; strict mode gates existing dev, build, type-check, and test scripts.
  - Prints next-steps checklist.

== PROMPT TEMPLATES (templates/.github/prompts/*.prompt.md) ==

Each is a markdown file with YAML frontmatter `description: ...`.

  new-feature.prompt.md       — 6 steps: read docs → identify REQ → plan →
                                implement → update governance → DoD report
  scope-override.prompt.md    — 6 steps + 4 sub-steps for the 5 doc updates;
                                explicit anti-patterns list
  audit-traceability.prompt.md — 6 steps: run script → categorize findings →
                                diagnose → recommend → offer fix → re-run
  accessibility-review.prompt.md — 6 steps: scope → checklist → walk →
                                severity-rank → report → update checklist log

== LIVING DOCS (templates/docs/*) ==

Each has `<!-- Vibe Check kit v1.1.0 -->` header and {{PROJECT_NAME}} title.

  BRD.md — sections: Project Intent, Project Type, In Scope, Out of Scope,
           Functional Requirements (table + per-REQ status block for the 5
           seeded REQs), Non-Functional Constraints, Scope Changes
           (Append-Only) table, Glossary.

  PRD.md — product summary, users and jobs, primary workflows, product
           behavior, acceptance baseline, and prototype limitations.

  REQUIREMENTS.md — engineering specs grouped by category. Pre-populated with
                    detailed entries for REQ-GOV-001/002/003 and
                    REQ-UX-001/002.

  Traceability.md — table mapping the 5 seeded REQs to kit files.

  Decisions.md — DEC format spec at top (Date/Status/Context/Decision/
                 Consequences/Linked REQs). Pre-populated with DEC-001
                 ("Adopt Vibe Check governance model").

  Out-of-Scope.md — append-only table format with promotion process.

  Accessibility-Checklist.md — WCAG 2.1 AA in 4 buckets (Perceivable,
                               Operable, Understandable, Robust). Each row
                               has WCAG citation. Verification log at bottom.

  Functional-Requirements-Handoff.md — engineering one-pager template with
                                       User Story / Acceptance Criteria /
                                       Inputs / Outputs / Edge Cases /
                                       Dependencies / Implementation Notes.

== EXAMPLES.md (KIT-LEVEL DOC) ==

Five worked scenarios using a fictional reference app called "Acme Pulse"
(survey builder). Examples must NOT reference any real company or product.

  1. Agent pushes back on scope creep (chat transcript)
  2. Clean scope override (shows the 7-step diff sequence)
  3. Traceability audit catches drift (shows enforcer output)
  4. Out-of-scope as a feature, not a failure
  5. Accessibility check before "done"

End with a "day-to-day pattern" 6-step workflow.

== README.md (KIT-LEVEL) ==

Sections: hook + tagline, the problem (vibe coding tax), what you get (3-layer
table), what it looks like in practice (sample agent push-back transcript),
60-second install (Path A drag-drop + Path B script), supported tools table,
status & maintenance honesty, license, credits.

== ACCEPTANCE CRITERIA ==

  [ ] All files in the structure above exist
  [ ] No references to specific real companies, products, or proprietary
      systems anywhere in the kit
  [ ] node init.mjs against an empty test directory produces a working
      scaffolded project
  [ ] node scripts/vibe-check.mjs against the scaffolded project exits 0
  [ ] npm test exercises bootstrap, empty scans, exact traceability rows, and a clean pass
  [ ] README opens with tagline and clear positioning
  [ ] CUSTOMIZING.md explains extension without modifying core
  [ ] All four agent files contain functionally equivalent rules
  [ ] Enforcer is zero-dependency, runs on Node 18+

Build the kit. Use this spec verbatim. Do not improvise structure or naming.
```

---

## After regenerating

1. Run `npm test` to verify bootstrap and enforcement end to end.
2. Diff the generated files against the spec sections above to catch regressions.
3. Update `manifest.json` and `CHANGELOG.md` if you add anything new.
4. Push to your personal GitHub. Pick a repo name (recommended: `vibe-check` or `vibe-check-for-ai-pms`).
