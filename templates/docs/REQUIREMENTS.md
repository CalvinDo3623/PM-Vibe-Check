<!-- Vibe Check kit v1.1.0 - REQUIREMENTS template -->

# Engineering Requirements — {{PROJECT_NAME}}

> Detailed specs per REQ ID. Sister document to `docs/BRD.md` (intent and scope), `docs/PRD.md` (product behavior), and `docs/Traceability.md` (source mappings).

---

## Governance Requirements

### REQ-GOV-001 — BRD-First Rule
**Type:** Process
**Status:** Active

Before any implementation:
1. AI agent reads `docs/BRD.md`, `docs/REQUIREMENTS.md`, `docs/requirements-index.json`.
2. Agent identifies authorizing REQ ID(s).
3. If none exists, agent pushes back. No silent additions.

**Verification:** Code review + agent contract in `.github/copilot-instructions.md`.

### REQ-GOV-002 — Scope Override Protocol
**Type:** Process
**Status:** Active

Out-of-scope additions require updates to 5 docs BEFORE any code:
- `docs/requirements-index.json`
- `docs/BRD.md` (table + Scope Changes log)
- `docs/REQUIREMENTS.md`
- `docs/Traceability.md`
- `docs/Decisions.md` (if architectural)

**Verification:** `vibe-check.mjs` checks BRD↔JSON status sync, Decisions format, etc.

### REQ-GOV-003 — REQ-Tag Required for Code Changes
**Type:** Process
**Status:** Active

Every file under enforcement scope must contain at least one valid REQ ID comment matching the pattern in `vibe-check.config.json`.

**Verification:** `node scripts/vibe-check.mjs` exits non-zero on missing tags.

---

## UX Requirements

### REQ-UX-001 — Clean UI baseline
**Type:** UX
**Status:** Active

All user-facing surfaces must meet:
- Consistent spacing scale
- Typography hierarchy (max 3 visible weights, max 4 sizes per surface)
- Clear primary/secondary action distinction
- No "default browser" styling for inputs/buttons in production paths

**Verification:** Manual UX review per page.

### REQ-UX-002 — WCAG 2.1 AA accessibility target
**Type:** UX
**Status:** Active

Every UI-touching change must verify the applicable items in `docs/Accessibility-Checklist.md` before being marked Implemented.

Minimum bar:
- All form fields labeled
- Color contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text
- Keyboard reachable (no mouse-only interactions)
- Visible focus indicators
- ARIA used correctly (no overuse, no role="presentation" on interactive elements)
- Live regions for dynamic content updates

**Verification:** `accessibility-review.prompt.md` walkthrough before DoD.

---

## Project-Specific Requirements

<!-- Add new sections here as you create new REQ categories. Example: -->

<!--
## Wizard Requirements

### REQ-FLOW-001 — Step 1: Audience selection
**Type:** Feature
**Status:** Approved
**Inputs:** Audience type, segment filters
**Outputs:** Validated audience config object
**Edge cases:** Empty segment, single user
**Validation:** At least one segment required
-->

_TODO: add your project's REQ details here as you create them._
