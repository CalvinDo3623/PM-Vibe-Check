---
description: Run the full Scope Override Protocol when adding out-of-scope behavior
---

# Scope Override Workflow

The user has explicitly requested behavior NOT covered by an existing REQ. Run this protocol BEFORE writing any code.

## Step 1 — Confirm intent

Echo back to the user:
- The requested behavior in one sentence
- The fact that this is out of scope per current BRD
- Confirm they want a scope override (not just a log-and-skip)

If they decline, switch to logging the request in `docs/Out-of-Scope.md` and end.

## Step 2 — Determine the new REQ ID

- Pick the appropriate category from `docs/requirements-index.json`'s `categories` array. Do NOT invent a new category without explicit approval.
- Find the next sequential number in that category.
- Propose the new REQ ID and one-sentence title to the user. Get confirmation.

## Step 3 — Update governance docs (in this order)

You MUST update ALL of the following BEFORE writing code:

### 3a. `docs/requirements-index.json`
Add the new requirement object:
```json
{
  "id": "REQ-CATEGORY-NNN",
  "title": "Short title",
  "status": "approved",
  "category": "CATEGORY"
}
```

### 3b. `docs/BRD.md`
- Add a row to the Functional Requirements summary table.
- Add an entry under "Scope Changes (Append-only)" with:
  - Date
  - Summary of change
  - New REQ ID
  - Reason for override (1-2 sentences)

### 3c. `docs/REQUIREMENTS.md`
Add the engineering specification under the appropriate section:
- Inputs / outputs
- User-visible behavior
- Edge cases
- Validation rules
- Out-of-scope clarifications

### 3d. `docs/PRD.md`
Update the product workflow, states, or acceptance baseline when the new scope is user-visible.

### 3e. `docs/Traceability.md`
Add a row mapping the new REQ ID to the planned file paths (even if not yet created).

### 3f. `docs/Decisions.md` (if architectural)
If the change affects architecture, behavior, routing, or state model, add a `DEC-NNN` entry:
```markdown
### DEC-NNN — Short title
**Context:** Why this came up
**Decision:** What was chosen
**Consequences:** Tradeoffs and downstream effects
**Linked:** REQ-CATEGORY-NNN
```

## Step 4 — Confirm doc updates

Show the user a summary of all six (or five, if no DEC) updates. Get explicit confirmation before proceeding.

## Step 5 — Implement

Now you may write code. Every new file gets the REQ tag.

## Step 6 — Close the loop

After implementation:
- Update `docs/Traceability.md` with actual final file paths if they differ from planned.
- Flip status in `requirements-index.json` to `implemented` (or `in-progress` if work continues).
- Run `node scripts/vibe-check.mjs` and resolve failures.
- Report completion.

---

## Anti-patterns (do NOT do these)

- ❌ Writing code first, then "back-filling" the docs
- ❌ Inventing a new category without approval
- ❌ Skipping the BRD Scope Changes log entry
- ❌ Marking status as `implemented` before code exists
- ❌ Treating the override as a one-line task — it's a five-step protocol
