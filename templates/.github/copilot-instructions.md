# Copilot Instructions — {{PROJECT_NAME}}

> Powered by **Vibe Check for AI PMs** (kit version 1.1.0)
> https://github.com/[your-org]/vibe-check

This project uses a living governance model. Follow these rules strictly. They are not optional.

---

## 1) BRD-First Rule

Before implementing or modifying any feature, you MUST:

1. Read `docs/BRD.md` (business scope and governance)
2. Read `docs/PRD.md` (product workflows and acceptance baseline)
3. Read `docs/REQUIREMENTS.md` (detailed engineering specs)
4. Read `docs/requirements-index.json` (machine-readable canonical list)
5. Identify the requirement ID(s) that authorize the change.

If you cannot find a requirement that covers the requested behavior, you MUST push back:
- Explain that the feature is out of scope per BRD.
- Offer two options: (a) scope override (see §3), or (b) log it in `docs/Out-of-Scope.md` and move on.
- Do NOT silently implement.

Linked requirement: REQ-GOV-001

---

## 2) Requirement ID is Mandatory for All Code Changes

Every implemented behavior must map to one or more REQ IDs.

- For pages and entry-point files: include a comment near the top referencing the REQ id(s) (e.g., `// REQ-FEATURE-002`).
- For shared components: include the REQ mapping comment in the file header.
- For utility files used by multiple features: list all relevant REQ IDs.

REQ ID format: `REQ-<CATEGORY>-<NNN>` where `<CATEGORY>` MUST exist in `docs/requirements-index.json`'s `categories` array. Do NOT invent new categories without explicit user approval.

No orphan behavior is allowed.

Linked requirement: REQ-GOV-003

---

## 3) Scope Override Protocol

If (and only if) the user explicitly says they want to override scope, you MUST update ALL of the following BEFORE writing code:

1. **Create a new requirement ID** (next sequential number in the appropriate category).
2. **Update `docs/requirements-index.json`** — add the new requirement object with `status: "approved"` (unless user says `proposed`).
3. **Update `docs/BRD.md`** — add a row to the Functional Requirements table AND an entry under "Scope Changes (Append-only)" with date, summary, and new REQ id.
4. **Update `docs/PRD.md`** — update the workflow or acceptance baseline for user-visible behavior.
5. **Update `docs/REQUIREMENTS.md`** — add the detailed engineering specification under the appropriate section.
6. **Update `docs/Traceability.md`** — add exact planned mappings (routes/components/files).
7. **Update `docs/Decisions.md`** — add a `DEC-NNN` entry if the change affects architecture, behavior, routing, or state model. Format: `Context / Decision / Consequences / Linked REQs`.
8. Confirm doc updates with the user.
9. Only then proceed with implementation.

If the user does NOT want to override (just exploring), log to `docs/Out-of-Scope.md` with date, request, and reasoning.

Linked requirement: REQ-GOV-002

---

## 4) Definition of Done

A change is done only if ALL of the following are true:

- It references valid REQ id(s) in the file headers.
- It matches the BRD scope (no extra "helpful" additions).
- `docs/Traceability.md` contains exact active source paths.
- `docs/PRD.md` reflects changed workflows or acceptance behavior.
- The status in `docs/requirements-index.json` is current (typically flipped to `implemented`).
- For UI-touching changes: the relevant items in `docs/Accessibility-Checklist.md` are verified.
- `node scripts/vibe-check.mjs` exits 0.

Linked requirements: REQ-GOV-001, REQ-UX-001, REQ-UX-002

---

## 5) Project-Specific Constraints

<!-- Edit this section to reflect your project. Defaults shown below. -->

- Project type: `{{PROJECT_TYPE}}`
- No external network calls without an explicit REQ.
- No persistence beyond runtime unless an explicit REQ adds it.
- Accessibility: WCAG 2.1 AA target (or as defined in `docs/Accessibility-Checklist.md`).
- Avoid overengineering; prefer clarity and stability.

---

## 6) Available Prompt Workflows

Use the prompts under `.github/prompts/` for blessed workflows:

- `new-feature.prompt.md` — start any new feature
- `scope-override.prompt.md` — handle out-of-scope requests properly
- `audit-traceability.prompt.md` — periodic drift check
- `accessibility-review.prompt.md` — pre-DoD UI verification

---

## 7) When in Doubt

If a request is ambiguous, ask the user:
- "Which REQ ID does this fall under?"
- "Is this a scope override? If yes, I'll run the protocol."
- "Should I log this in Out-of-Scope and skip for now?"

Pushing back is the correct behavior. Silent implementation is not.
