---
description: Pre-DoD accessibility review against the project checklist
---

# Accessibility Review

Run before declaring any UI-touching REQ "Implemented."

## Step 1 — Identify scope

Confirm with the user:
- Which REQ ID(s) are being reviewed
- Which page/component/route is the target
- Any specific user flows to verify

## Step 2 — Read the checklist

Open `docs/Accessibility-Checklist.md`. Note which items apply to the target (some may be N/A — e.g., audio captioning items don't apply to a static form).

## Step 3 — Walk the checklist

For each applicable item, verify against the actual implementation:

- ✅ **Pass** — implemented correctly
- ⚠️  **Warning** — implemented but suboptimal (e.g., contrast 4.5:1, passes AA but not AAA)
- ❌ **Fail** — not implemented or broken
- N/A — does not apply to this target

For each fail or warning:
- Cite the file and line
- Quote the relevant WCAG criterion
- Suggest a specific fix

## Step 4 — Severity-rank the failures

- **Blocker** — affects keyboard users, screen reader users, or violates WCAG A
- **High** — violates WCAG AA
- **Medium** — affects usability but not compliance
- **Low** — polish

## Step 5 — Report

Format:

```
Accessibility Review — REQ-X-NNN — {{date}}

Target: <page or component>

Pass: N / Total applicable: M

Blockers (X):
  - ...

High (Y):
  - ...

Medium / Low (Z):
  - ...

Recommendation: [Ready for DoD] / [Fix blockers and re-review] / [Address high before merge]
```

## Step 6 — Update the checklist

If items are now verified for this REQ, update `docs/Accessibility-Checklist.md` with date and reviewer initials in the relevant rows.

---

## Anti-patterns

- ❌ Marking items pass without actually inspecting code/UI
- ❌ Skipping items because they "look fine"
- ❌ Treating contrast as the only a11y concern (keyboard, focus, ARIA, semantics all matter)
- ❌ Approving DoD with open Blockers
