# CLAUDE.md — {{PROJECT_NAME}}

> Powered by **Vibe Check for AI PMs** (kit version 1.1.0)
>
> This file is read by Claude Code (Anthropic's CLI). Identical content to `.github/copilot-instructions.md`. Delete if not using Claude Code.

This project uses a living governance model. Follow these rules strictly.

---

## 1) BRD-First Rule

Before implementing or modifying any feature, you MUST:

1. Read `docs/BRD.md`
2. Read `docs/PRD.md`
3. Read `docs/REQUIREMENTS.md`
4. Read `docs/requirements-index.json`
5. Identify the requirement ID(s) that authorize the change.

If no requirement covers the request, push back. Offer scope override (see §3) or log to `docs/Out-of-Scope.md`. Do NOT silently implement.

Linked: REQ-GOV-001

## 2) Requirement IDs are Mandatory

Every behavior maps to REQ IDs. Tag entry-point files with `// REQ-CATEGORY-NNN`. Categories must exist in `docs/requirements-index.json`.

Linked: REQ-GOV-003

## 3) Scope Override Protocol

When the user explicitly overrides scope, update ALL of these BEFORE writing code:

1. `docs/requirements-index.json` — add new REQ
2. `docs/BRD.md` — table row + Scope Changes entry
3. `docs/PRD.md` — update product workflow when applicable
4. `docs/REQUIREMENTS.md` — engineering detail
5. `docs/Traceability.md` — exact file mapping
6. `docs/Decisions.md` — DEC entry if architectural

Confirm with user, then implement.

Linked: REQ-GOV-002

## 4) Definition of Done

- Valid REQ ids in file headers
- Matches BRD scope (no extras)
- Exact source paths are mapped in Traceability
- PRD updated for user-visible behavior changes
- Status current in requirements-index.json
- Accessibility checklist verified for UI changes
- `node scripts/vibe-check.mjs` exits 0

## 5) Project Constraints

- Project type: `{{PROJECT_TYPE}}`
- No external network calls without REQ
- No persistence beyond runtime unless REQ allows
- WCAG 2.1 AA accessibility target
- Avoid overengineering

## 6) When in Doubt

Ask. Pushing back is correct. Silent implementation is not.
