<!-- Vibe Check kit v1.0.0 — Traceability template -->

# Traceability — {{PROJECT_NAME}}

> Maps each requirement ID to the files, routes, and components that implement it. Updated whenever code changes scope.

---

## How to read this

| Column | Meaning |
|---|---|
| **REQ ID** | Canonical identifier from `requirements-index.json` |
| **Files / Routes** | Source files, routes, or components implementing this REQ |
| **Notes** | Context, partial-implementation flags, dependencies |

---

## Active mappings

| REQ ID | Files / Routes | Notes |
|---|---|---|
| REQ-GOV-001 | `.github/copilot-instructions.md`, `AGENTS.md`, `CLAUDE.md`, `.cursorrules` | Agent contract enforcement |
| REQ-GOV-002 | `.github/prompts/scope-override.prompt.md`, `scripts/vibe-check.mjs` | Override protocol + enforcement |
| REQ-GOV-003 | `scripts/vibe-check.mjs`, `vibe-check.config.json` | REQ tag check |
| REQ-UX-001 | _TODO_ | Add when first UI lands |
| REQ-UX-002 | `docs/Accessibility-Checklist.md`, `.github/prompts/accessibility-review.prompt.md` | A11y enforcement |

---

## Adding a new mapping

When implementing a new REQ:
1. Add a row above with the REQ ID and planned file paths.
2. After implementation, update the row with actual final paths.
3. If a REQ touches many files, list the entry points; group helpers under a parent path (e.g., `lib/wizard/**`).
