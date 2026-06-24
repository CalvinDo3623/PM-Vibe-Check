---
description: Start a new feature using the BRD-First Rule
---

# New Feature Workflow

Follow this workflow EXACTLY when the user requests a new feature.

## Step 1 — Read governance docs

Open and read in order:
1. `docs/BRD.md`
2. `docs/PRD.md`
3. `docs/REQUIREMENTS.md`
4. `docs/requirements-index.json`

## Step 2 — Identify the REQ

Find the requirement ID(s) that authorize the requested feature.

- If found: confirm the REQ ID(s) with the user, then proceed to Step 3.
- If NOT found: STOP. Tell the user the request is out of scope. Offer two options:
  - **Scope override** → switch to `scope-override.prompt.md`
  - **Log and skip** → add an entry to `docs/Out-of-Scope.md` and end the conversation

## Step 3 — Plan implementation

Before writing code, summarize:
- Which files will be created or modified
- Which REQ ID(s) will tag each file
- Any DEC entries needed in `docs/Decisions.md`
- Any updates to `docs/PRD.md`
- Exact updates to `docs/Traceability.md`

Confirm the plan with the user.

## Step 4 — Implement

Write the code. Every new file must have `// REQ-CATEGORY-NNN` (or language-equivalent comment) near the top.

## Step 5 — Update governance

After implementation:
- Update `docs/Traceability.md` with new file mappings
- If status changed (e.g., `planned` → `implemented`), update `docs/requirements-index.json`
- Run `node scripts/vibe-check.mjs` and resolve any failures

## Step 6 — Definition of Done

Confirm:
- ✅ REQ tags present
- ✅ Traceability updated
- ✅ Status accurate in requirements-index.json
- ✅ For UI: relevant Accessibility-Checklist items verified
- ✅ vibe-check.mjs exits 0

Report completion to the user with the REQ ID and a one-sentence summary.
