# Vibe Check for AI PMs — v1 Specification

> *Vibe coding gets you a prototype. This keeps your agent honest while you build it.*

**Status:** Draft for review
**Owner:** Calvin Do
**Last updated:** 2026-05-08
**Kit version target:** 1.0.0

---

## 1. Purpose & Positioning

### 1.1 What it is
A drop-in **governance starter kit** for product managers (and PM-adjacent builders) prototyping software with AI coding agents (Copilot, Claude, Cursor, etc.).

### 1.2 The problem it solves
AI coding agents are exceptional at producing code fast — and equally exceptional at producing code that drifts from intent, accumulates orphan behaviors, ignores accessibility, and leaves no audit trail of *why* anything exists. For PMs prototyping with agents, this drift compounds quickly.

Vibe Check installs a lightweight **agent contract + living documentation system + build-time enforcement** that makes the agent push back on scope creep, require every behavior to map to a requirement, and keep documentation in sync with code.

### 1.3 Who it's for
- AI Product Managers building prototypes
- Solo builders / indie hackers using agents heavily
- Anyone who has felt "I asked for X, I got Y, and I have no idea what else changed"

### 1.4 What it's NOT
- A framework (no runtime, no dependencies for your app)
- A heavyweight enterprise governance platform
- A one-size-fits-all rulebook — it's a *starter*. Fork it, strip what you don't need, add what you do.
- Stack-specific (Next.js / Python / etc.) — the kit is stack-agnostic; you configure enforcement paths.

### 1.5 Design principles
1. **Friendly, not bureaucratic.** Tone in docs and prompts is conversational.
2. **Opinionated defaults, easy escapes.** Sensible out-of-the-box behavior; everything is overridable via `vibe-check.config.json`.
3. **No runtime footprint.** Pure docs + a Node script + agent instructions. Doesn't touch your app.
4. **Agent-native.** Every artifact is something an AI agent can read, follow, and update.
5. **Take what fits.** README explicitly invites users to fork and customize.

---

## 2. The Three Layers

The kit has three reusable layers. Users can adopt all three or just one.

| Layer | Artifact(s) | Purpose |
|---|---|---|
| **Agent Contract** | `.github/copilot-instructions.md` + `.github/prompts/*` | Tells the AI agent the rules of engagement |
| **Living Docs** | `docs/BRD.md`, `REQUIREMENTS.md`, `Traceability.md`, `Decisions.md`, `Out-of-Scope.md`, `Accessibility-Checklist.md`, `requirements-index.json` | Single source of truth for scope, behavior, and decisions |
| **Build-Time Enforcement** | `scripts/vibe-check.mjs`, `vibe-check.config.json`, GitHub Action, husky pre-commit | Mechanical verification that code and docs stay in sync |

---

## 3. Folder Structure

```
vibe-check/
├── README.md                              ← positioning, install, philosophy (public-facing)
├── LICENSE                                 ← MIT
├── CHANGELOG.md                            ← kit version history
├── manifest.json                           ← { "name", "version", "schema_version" }
├── init.mjs                                ← interactive bootstrap script
│
├── docs/                                   ← docs ABOUT the kit itself
│   ├── PHILOSOPHY.md                       ← why living BRD + agent contract
│   ├── INSTALL.md                          ← step-by-step setup
│   ├── CUSTOMIZING.md                      ← add categories, tweak rules, swap stacks
│   ├── EXAMPLES.md                         ← real walkthroughs (sanitized)
│   └── PROMPT-LIBRARY.md                   ← how to use the prompt files
│
└── templates/                              ← what gets copied INTO a user's project
    ├── .github/
    │   ├── copilot-instructions.md         ← THE agent contract (parameterized)
    │   ├── prompts/
    │   │   ├── new-feature.prompt.md
    │   │   ├── scope-override.prompt.md
    │   │   ├── audit-traceability.prompt.md
    │   │   └── accessibility-review.prompt.md
    │   └── workflows/
    │       └── vibe-check.yml              ← GitHub Action: runs check on PR
    │
    ├── docs/
    │   ├── BRD.md                          ← business scope skeleton
    │   ├── REQUIREMENTS.md                 ← engineering-spec skeleton
    │   ├── Traceability.md                 ← REQ → file map
    │   ├── Decisions.md                    ← DEC-NNN log
    │   ├── Out-of-Scope.md                 ← rejected requests log
    │   ├── Accessibility-Checklist.md      ← WCAG checklist tied to REQ-UX
    │   ├── Functional-Requirements-Handoff.md  ← optional eng handoff format
    │   └── requirements-index.json         ← seeded REQ-GOV-001..003
    │
    ├── scripts/
    │   └── vibe-check.mjs                  ← the enforcer
    │
    ├── .husky/
    │   └── pre-commit                      ← runs vibe-check
    │
    └── vibe-check.config.json              ← user-editable config
```

---

## 4. File-by-File Spec

### 4.1 `README.md` (kit root, public-facing)

**Purpose:** First impression. Hook → problem → solution → install → philosophy → invite to fork.

**Required sections:**
1. Headline + tagline
2. The problem (1 paragraph: vibe coding drift)
3. What you get (3-bullet summary of the three layers)
4. 60-second install
5. What it looks like in practice (a screenshot or code block of an agent pushing back)
6. Take what fits (explicit permission to customize)
7. Status / maintenance posture (honest expectation-setting)
8. License + credits

### 4.2 `manifest.json`

```json
{
  "name": "vibe-check",
  "version": "1.0.0",
  "schemaVersion": 1,
  "description": "Governance starter kit for AI PMs prototyping with coding agents."
}
```

### 4.3 `init.mjs` (interactive bootstrap)

**Behavior:**
1. Detect if it's being run inside a target project (cwd != kit dir).
2. Prompt for:
   - Project name
   - Project type (`prototype` / `internal-tool` / `other`) — affects default constraints
   - Enforcement scope: glob patterns for folders that need REQ tags (default: `src/**`)
   - REQ categories to seed (default: `GOV`, `UX`; user can add e.g. `WIZ`, `API`)
   - Install GitHub Action? (y/n)
   - Install husky pre-commit? (y/n)
3. Copy `templates/**` into target project, substituting `{{PROJECT_NAME}}`, `{{CATEGORIES}}`, etc.
4. Generate `vibe-check.config.json` from answers.
5. Seed `requirements-index.json` with `REQ-GOV-001/002/003`.
6. Add npm scripts to host `package.json` if it exists:
   - `"vibe-check": "node scripts/vibe-check.mjs"`
   - `"prepare": "husky"` (if husky chosen)
7. Print a "next steps" checklist.

**Implementation notes:**
- Pure Node, no dependencies (uses `node:readline/promises`).
- Idempotent: detects existing files, asks before overwriting.

### 4.4 `vibe-check.config.json` (in user's project)

```json
{
  "kitVersion": "1.0.0",
  "enforcement": {
    "roots": ["src/**"],
    "fileExtensions": [".ts", ".tsx", ".js", ".jsx"],
    "requireReqTagPerFile": true
  },
  "requirements": {
    "indexPath": "docs/requirements-index.json",
    "categories": ["GOV", "UX"],
    "idPattern": "^REQ-[A-Z]+-\\d{3}$"
  },
  "docs": {
    "brd": "docs/BRD.md",
    "requirements": "docs/REQUIREMENTS.md",
    "traceability": "docs/Traceability.md",
    "decisions": "docs/Decisions.md",
    "outOfScope": "docs/Out-of-Scope.md",
    "accessibilityChecklist": "docs/Accessibility-Checklist.md"
  },
  "checks": {
    "requireTraceabilityForImplemented": true,
    "requireBrdJsonStatusMatch": true,
    "requireDecisionFormat": true
  }
}
```

### 4.5 `templates/.github/copilot-instructions.md`

Updated agent contract. Key changes vs. the current `ee-campaigns` version:

- Versioned header: `vibe-check-version: 1.0.0`
- References ALL governance docs (5 instead of 3)
- Out-of-Scope logging step in the Scope Override Protocol
- Accessibility Checklist consultation as part of Definition of Done
- Explicit "do not invent REQ categories" rule (must exist in `requirements-index.json` `categories` array)
- Pointer to prompt files for blessed workflows
- `{{PROJECT_NAME}}` and `{{PROJECT_TYPE}}` placeholders

### 4.6 `templates/.github/prompts/*.prompt.md`

Four reusable prompt files invoked by the user (or referenced by the agent):

| File | When to invoke | What it does |
|---|---|---|
| `new-feature.prompt.md` | Starting any new feature | Forces agent to walk BRD-First Rule: read BRD → REQUIREMENTS → index → identify REQ ID → only then propose code |
| `scope-override.prompt.md` | User explicitly wants out-of-scope work | Runs full doc-update protocol; refuses code until docs are committed |
| `audit-traceability.prompt.md` | Periodic check | Scans codebase for REQ tags, reconciles against Traceability.md, reports drift |
| `accessibility-review.prompt.md` | Before declaring DoD | Walks WCAG checklist against current pages |

### 4.7 `templates/docs/*` skeletons

Each starts with:
- A `<!-- Vibe Check kit v1.0.0 -->` comment
- Brief instructions for the human
- The structural skeleton (tables, headings)
- A worked example REQ-GOV row already populated

**`BRD.md`** — Business Requirements Document
- Project intent
- In-scope / out-of-scope
- Functional Requirements summary table (ID, title, status)
- Scope Changes (Append-only) log
- Non-functional constraints

**`REQUIREMENTS.md`** — engineering-detailed specs per REQ ID

**`Traceability.md`** — markdown table: REQ ID → files/routes/components

**`Decisions.md`** — DEC-NNN log: Context / Decision / Consequences / Linked REQs

**`Out-of-Scope.md`** — rejected requests log: Date / Request / Reasoning / Status

**`Accessibility-Checklist.md`** — WCAG 2.1 AA-aligned checklist mapped to REQ-UX-001/002

**`Functional-Requirements-Handoff.md`** — optional eng handoff format (one-pager per REQ)

**`requirements-index.json`** — machine-readable canonical list:
```json
{
  "schemaVersion": 1,
  "categories": ["GOV", "UX"],
  "requirements": [
    { "id": "REQ-GOV-001", "title": "BRD-First Rule", "status": "active", "category": "GOV" },
    { "id": "REQ-GOV-002", "title": "Scope Override Protocol", "status": "active", "category": "GOV" },
    { "id": "REQ-GOV-003", "title": "REQ-Tag Required for Code Changes", "status": "active", "category": "GOV" }
  ]
}
```

### 4.8 `templates/scripts/vibe-check.mjs`

Generalized version of `governance-check.mjs`. Key changes:

- Reads `vibe-check.config.json` instead of hardcoded paths
- Configurable enforcement roots (glob patterns via `node:fs.glob` or simple matching)
- Configurable REQ ID regex
- All checks toggleable via config
- Pretty CLI output: grouped errors with file:line, summary at end
- Exit code 1 on failure, 0 on success
- `--warn-only` flag to convert failures to warnings (useful for migration)
- Zero npm dependencies (pure Node)

**Checks performed (each toggleable):**
1. Every file under enforcement roots has at least one REQ tag
2. Every REQ tag in code exists in `requirements-index.json`
3. Every implemented/active requirement appears in `Traceability.md`
4. BRD inline statuses match `requirements-index.json` statuses
5. Decisions follow `DEC-NNN` format
6. Out-of-Scope entries have date + reasoning
7. REQ category portion of every ID is in `categories` array

### 4.9 `templates/.github/workflows/vibe-check.yml`

```yaml
name: Vibe Check
on:
  pull_request:
  push:
    branches: [main]
jobs:
  vibe-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: node scripts/vibe-check.mjs
```

### 4.10 `templates/.husky/pre-commit`

```sh
node scripts/vibe-check.mjs
```

### 4.11 `docs/PHILOSOPHY.md` (kit-level)

Short essay (~500 words):
- Why living BRD beats static specs
- Why agents need a contract, not just a system prompt
- Why traceability is the unlock for AI-assisted development
- Why "take what fits" beats "follow this exactly"

### 4.12 `docs/INSTALL.md`

Two paths:
1. **Quick:** `npx vibe-check init` (future; for v1: clone + `node init.mjs`)
2. **Manual:** copy template files individually, configure by hand

### 4.13 `docs/CUSTOMIZING.md`

How to:
- Add a new REQ category
- Disable specific checks
- Change enforcement roots
- Swap the WCAG checklist for a different a11y standard
- Add custom checks to `vibe-check.mjs`

### 4.14 `docs/EXAMPLES.md`

Sanitized real-world walkthroughs from `ee-campaigns`:
- An agent pushing back on a scope-creep request
- A scope-override that produced a clean DEC entry
- A traceability audit that caught drift

(All examples scrubbed of any Microsoft-specific terminology.)

---

## 5. Sanitization Rules

When extracting from `ee-campaigns`, the following must NOT appear in any kit file:

- ❌ "Microsoft", "ee-campaigns", "campaigns" (as a domain term), "wizard" (as a domain term)
- ❌ Any specific REQ-WIZ examples — replace with generic REQ-FEATURE examples
- ❌ Any product-name placeholders → use `{{PROJECT_NAME}}` or generic `Acme`
- ❌ Any internal tool/program names

✅ OK to keep: REQ-GOV-001/002/003 (these are kit-defined, not project-specific) and REQ-UX-001/002 (generic accessibility)

---

## 6. v1 Scope Boundaries (what's IN, what's OUT)

### IN for v1
- Full folder structure above
- Interactive `init.mjs`
- All template docs
- Generalized `vibe-check.mjs` with config-driven behavior
- 4 prompt templates
- GitHub Action + husky pre-commit
- README, INSTALL, PHILOSOPHY, CUSTOMIZING, EXAMPLES, PROMPT-LIBRARY
- MIT LICENSE
- CHANGELOG with v1.0.0 entry

### OUT for v1 (defer to v1.1+)
- npm package publication (`npx vibe-check init`)
- Glossary / Personas templates
- VS Code snippet pack for REQ tag insertion
- Web dashboard / traceability graph visualizer
- Multi-language `.cursorrules` / `AGENTS.md` / `CLAUDE.md` parallel files (v1 ships GitHub Copilot format only; doc CUSTOMIZING.md notes how to adapt)
- Pre-built REQ category packs (e.g., "wizard kit", "API kit")

---

## 7. Build Sequence

When you say "build it":

1. Create `vibe-check/` folder structure
2. Write all kit-level files (README, LICENSE, CHANGELOG, manifest, init, kit docs)
3. Write all `templates/**` files
4. Self-test: dry-run `init.mjs` against a fake target dir, verify outputs
5. Verify `vibe-check.mjs` runs cleanly against the freshly-initialized fake project
6. Produce **`REBUILD-PROMPT.md`** — a single comprehensive prompt you paste into a fresh Copilot session on your personal PC to regenerate the entire kit

---

## 8. Acceptance Criteria

v1 is done when:

- [ ] All files in §3 exist
- [ ] No Microsoft/ee-campaigns-specific references remain (per §5)
- [ ] `node init.mjs` against an empty test directory produces a working scaffolded project
- [ ] `node scripts/vibe-check.mjs` against the scaffolded project exits 0
- [ ] README opens with the tagline and a clear positioning statement
- [ ] CUSTOMIZING.md explains how to extend without modifying core
- [ ] REBUILD-PROMPT.md exists and is self-contained

---

## 9. Open Questions for Calvin

1. **License:** MIT (assumed). Confirm or change.
2. **GitHub Copilot only for v1**, or also include `AGENTS.md` (Cursor/Claude Code) parallel? — recommend Copilot-only for v1, document the pattern in CUSTOMIZING for users to replicate.
3. **`init.mjs` interactivity:** full prompts, or also support a `--config path/to/answers.json` non-interactive mode? — recommend interactive only for v1.
4. **Worked examples in EXAMPLES.md:** real screenshots from `ee-campaigns` (sanitized) or invented examples? — recommend sanitized real ones (more credible).

---

## 10. Approval

Once you approve (or request edits), I'll proceed to build per §7.
