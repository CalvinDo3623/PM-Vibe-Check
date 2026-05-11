# Prompt Library

The kit ships with four reusable prompt templates under `templates/.github/prompts/`. They encode the most common governance workflows so you don't have to retype them.

## How to use a prompt

In GitHub Copilot Chat (VS Code), reference the file directly:

```
@workspace follow .github/prompts/new-feature.prompt.md — I want to add X
```

In Claude Code or Cursor, paste the file contents into chat as the first turn, then state your request.

You can also have the agent read the file by referencing it: *"Use the workflow defined in `.github/prompts/scope-override.prompt.md`."*

---

## The four prompts

### `new-feature.prompt.md`
**When to use:** Starting any new feature.
**What it does:** Forces the agent to walk the BRD-First Rule before writing code. Reads BRD → REQUIREMENTS → index → identifies REQ ID → confirms with you → only then proposes implementation.

### `scope-override.prompt.md`
**When to use:** You explicitly want to add a behavior that isn't covered by an existing REQ.
**What it does:** Runs the full doc-update protocol — creates the REQ, updates 5 doc files, requires your confirmation — *before* writing any code.

### `audit-traceability.prompt.md`
**When to use:** Periodic health check (weekly, before merging a big PR, before declaring milestones).
**What it does:** Scans the codebase for REQ tags, reconciles against `Traceability.md`, reports drift. Equivalent to running `vibe-check.mjs` but with narrative explanation.

### `accessibility-review.prompt.md`
**When to use:** Before declaring any UI-touching REQ "Implemented."
**What it does:** Walks the WCAG checklist in `Accessibility-Checklist.md` against the current page or component, flags issues with severity, suggests fixes.

---

## Writing your own prompts

These four cover the common cases. Add your own to `.github/prompts/` for project-specific workflows. Patterns that work well:

- **Code-review prompt** — "Review this diff against the linked REQ and tell me if it does more than the spec calls for."
- **Pre-merge checklist** — "Confirm all REQs touched in this PR have corresponding Traceability rows updated."
- **Demo-prep prompt** — "List all implemented REQs with one-sentence summaries, suitable for a stakeholder readout."
- **Sunset prompt** — "REQ-X-NNN is being deprecated. Walk the codebase, find every reference, and produce a removal plan."

Each is a markdown file. Each gets read by the agent on demand. Each saves you from re-explaining the same workflow.
