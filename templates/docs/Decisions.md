<!-- Vibe Check kit v1.1.0 - Decisions template -->

# Decisions — {{PROJECT_NAME}}

> Architecture and behavior decisions. Lightweight ADR (Architecture Decision Record) format. Append-only — never edit historical entries; supersede with a new DEC.

---

## Format

```markdown
### DEC-NNN — Short title
**Date:** YYYY-MM-DD
**Status:** Accepted | Superseded by DEC-MMM | Deprecated
**Context:** Why this decision needed to be made.
**Decision:** What was chosen.
**Consequences:** Tradeoffs, downstream effects, what this commits us to.
**Linked REQs:** REQ-A-NNN, REQ-B-NNN
```

---

## Decisions

### DEC-001 — Adopt Vibe Check governance model
**Date:** {{TODAY}}
**Status:** Accepted
**Context:** Need a lightweight way to keep AI-generated code aligned with intent and avoid scope drift.
**Decision:** Install Vibe Check kit. Use BRD/REQUIREMENTS/Traceability docs + agent contract + build-time enforcement.
**Consequences:** Slightly slower per-feature setup; significantly faster scope reasoning, easier hand-off, audit trail for every change.
**Linked REQs:** REQ-GOV-001, REQ-GOV-002, REQ-GOV-003
