<!-- Vibe Check kit v1.1.0 - BRD template -->

# Business Requirements Document — {{PROJECT_NAME}}

> This is the living source of truth for project scope. Every behavior in code traces back to a row in this document.

---

## 1. Project Intent

<!-- One paragraph: what is this project, who is it for, what problem does it solve? -->

_TODO: Write 2–4 sentences describing the project._

## 2. Project Type

`{{PROJECT_TYPE}}`

## 3. In Scope

<!-- Bullet list of what this project DOES address. -->

- _TODO_

## 4. Out of Scope

<!-- Bullet list of what this project explicitly does NOT address. Be specific — vague exclusions invite drift. -->

- _TODO_

## 5. Functional Requirements (Summary)

| ID | Title | Status |
|---|---|---|
| REQ-GOV-001 | BRD-First Rule | Active |
| REQ-GOV-002 | Scope Override Protocol | Active |
| REQ-GOV-003 | REQ-Tag Required for Code Changes | Active |
| REQ-UX-001 | Clean UI baseline | Active |
| REQ-UX-002 | WCAG 2.1 AA accessibility target | Active |

> Product workflows live in `docs/PRD.md`. Detailed engineering specs live in `docs/REQUIREMENTS.md`.

### REQ-GOV-001 — BRD-First Rule
Status: Active
Summary: Agent must read BRD/REQUIREMENTS/index before implementing.

### REQ-GOV-002 — Scope Override Protocol
Status: Active
Summary: Out-of-scope additions require updating 5 governance docs before code.

### REQ-GOV-003 — REQ-Tag Required for Code Changes
Status: Active
Summary: Every enforced source file must reference at least one valid REQ ID.

### REQ-UX-001 — Clean UI baseline
Status: Active
Summary: Visual polish required. Clean layout, consistent spacing, professional aesthetic.

### REQ-UX-002 — WCAG 2.1 AA
Status: Active
Summary: All UI changes verified against `docs/Accessibility-Checklist.md`.

---

## 6. Non-Functional Constraints

- Accessibility: WCAG 2.1 AA target (see `docs/Accessibility-Checklist.md`)
- No persistence beyond runtime unless an explicit REQ adds it
- No external network calls without an explicit REQ
- _TODO: add project-specific constraints_

---

## 7. Scope Changes (Append-Only)

> Every approved scope override appears here, in chronological order. Never edit prior entries.

| Date | Change | New REQ | Reason |
|---|---|---|---|
| _e.g. 2026-05-08_ | _Added X capability_ | REQ-FEATURE-001 | _Driven by user testing_ |

---

## 8. Glossary

<!-- Optional — define project-specific terminology to keep the agent from inventing terms. -->

_TODO_
