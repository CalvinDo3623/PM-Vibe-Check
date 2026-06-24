# AGENTS.md — {{PROJECT_NAME}}

> Powered by **Vibe Check for AI PMs** (kit version 1.1.0)
>
> This file follows the cross-tool `AGENTS.md` convention. It is identical in content to `.github/copilot-instructions.md`. If you only use one tool, delete the others.

This project uses a living governance model. Follow these rules strictly.

---

## 1) BRD-First Rule

Before implementing or modifying any feature, you MUST:

1. Read `docs/BRD.md`
2. Read `docs/PRD.md`
3. Read `docs/REQUIREMENTS.md`
4. Read `docs/requirements-index.json`
5. Identify the requirement ID(s) that authorize the change.

If you cannot find a requirement covering the request, push back. Offer scope override (see §3) or log to `docs/Out-of-Scope.md`. Do NOT silently implement.

Linked requirement: REQ-GOV-001

## 2) Requirement IDs are Mandatory

Every behavior maps to one or more REQ IDs. Tag entry-point files with `// REQ-CATEGORY-NNN`. Categories must exist in `docs/requirements-index.json`'s `categories` array.

Linked requirement: REQ-GOV-003

## 3) Scope Override Protocol

When the user explicitly overrides scope, update ALL of these BEFORE writing code:

1. `docs/requirements-index.json` — add new REQ
2. `docs/BRD.md` — add table row + Scope Changes entry
3. `docs/PRD.md` — update product workflow when applicable
4. `docs/REQUIREMENTS.md` — engineering detail
5. `docs/Traceability.md` — exact planned file mapping
6. `docs/Decisions.md` — DEC entry if architectural

Confirm with user, then implement.

Linked requirement: REQ-GOV-002

## 4) Definition of Done

- Valid REQ id(s) in file headers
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

Ask the user. Pushing back is correct. Silent implementation is not.
