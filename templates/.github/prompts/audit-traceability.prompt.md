---
description: Audit code-to-requirements traceability and report drift
---

# Traceability Audit

Run a narrative audit of the project's governance health.

## Step 1 — Run the enforcer

Execute:
```bash
node scripts/vibe-check.mjs
```

Capture all errors and warnings.

## Step 2 — Categorize findings

Group findings into:
- **Missing REQ tags** — files in enforcement scope without any REQ ID comment
- **Unknown REQ IDs** — REQ IDs in code that don't exist in requirements-index.json (typos or hallucinations)
- **Missing traceability rows** — implemented REQs not appearing in Traceability.md
- **Missing source mappings** — active source files or registered primary files not mapped exactly
- **Registry integrity** — duplicate IDs, missing required fields, invalid statuses, or missing sources
- **Requirement contract drift** — registry titles do not match REQUIREMENTS headings
- **Status mismatches** — BRD inline status disagreeing with requirements-index.json
- **Format violations** — DEC entries or Out-of-Scope entries missing required fields

## Step 3 — Diagnose root causes

For each finding, propose:
- What likely caused it (recent vibe coding, manual file edit, agent slip-up)
- The minimum fix required
- Whether the fix is mechanical (auto-fixable) or requires PM judgment

## Step 4 — Recommend actions

Produce a prioritized fix list:
1. **Critical** — broken governance (unknown REQ IDs, status mismatches)
2. **Important** — missing REQ tags on enforced files
3. **Hygiene** — missing traceability rows, format violations

## Step 5 — Offer to fix

For mechanical fixes (adding obvious REQ tags, syncing statuses), offer to apply them with user confirmation. For judgment calls, ask the user.

## Step 6 — Re-run

After fixes, run `node scripts/vibe-check.mjs` again. Confirm clean exit. Report final state.

---

## Output format

Use this structure for the report:

```
Traceability Audit — {{date}}

Summary: N errors, M warnings.

Critical (X):
  - ...

Important (Y):
  - ...

Hygiene (Z):
  - ...

Proposed actions:
  1. ...
  2. ...

Estimated fix time: ~N minutes.
```
