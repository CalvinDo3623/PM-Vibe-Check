# Examples

Worked scenarios showing Vibe Check in action. These use a fictional reference project — **Acme Pulse**, a multi-step survey builder — to keep things concrete without being prescriptive.

---

## Example 1: Agent pushes back on scope creep

**Context:** Acme Pulse has a 4-step wizard for building a survey. The BRD covers steps 1–4. The PM asks for a fifth.

**Chat:**

> **PM:** Add a step 5 for AI-generated follow-up questions based on respondent answers.
>
> **Agent:** Before I implement, I checked the governance docs:
>
> - `docs/BRD.md` defines the flow as 4 steps (REQ-FLOW-001 through REQ-FLOW-004).
> - `docs/REQUIREMENTS.md` has no section for adaptive follow-up questions.
> - `docs/requirements-index.json` confirms no matching REQ.
>
> This is **out of scope** as currently defined. Two options:
>
> 1. **Scope override.** I'll create REQ-FLOW-005, update BRD/PRD/REQUIREMENTS/Traceability/Decisions, then implement.
> 2. **Log and skip.** I'll add an entry to `Out-of-Scope.md` and we move on.
>
> Which do you want?

**What just happened:** The agent did exactly what `.github/copilot-instructions.md` told it to do — read the BRD before acting, identified the gap, refused to silently add behavior. The PM now has a real choice instead of an invisible scope expansion.

---

## Example 2: A clean scope override

**Context:** PM approves the override from Example 1.

**Agent's actions, in order:**

1. **Adds to `requirements-index.json`:**
   ```json
   {
     "id": "REQ-FLOW-005",
     "title": "AI-Generated Follow-Up Questions",
     "status": "approved",
     "category": "FLOW"
   }
   ```

2. **Adds a row to the BRD's Functional Requirements table:**
   ```
   | REQ-FLOW-005 | AI follow-up questions | Approved |
   ```

3. **Adds to BRD's Scope Changes log:**
   ```
   2026-05-08 — Added REQ-FLOW-005 to support AI-generated follow-up
   questions. Approved by PM. Driven by user testing feedback.
   ```

4. **Adds engineering detail to `REQUIREMENTS.md`** — inputs, outputs, edge cases, validation rules.

5. **Adds a DEC entry to `Decisions.md`:**
   ```
   ### DEC-007 — Use the approved generation service for follow-up questions
   Context: REQ-FLOW-005 requires generating context-aware questions.
   Decision: Use the project's approved generation service and client.
   Consequences: Adds API cost per session. Requires fallback when API
   is unavailable.
   Linked: REQ-FLOW-005
   ```

6. **Adds to `Traceability.md`:**
   ```
   | REQ-FLOW-005 | src/flows/step-5.tsx, src/services/follow-up.ts |
   ```

7. **Only then writes the code**, with `// REQ-FLOW-005` at the top of every new file.

**What just happened:** Two months from now, anyone — including the PM — can ask "why does step 5 exist?" and find the answer in 30 seconds. There is no orphan behavior.

---

## Example 3: Traceability audit catches drift

**Context:** PM has been vibing for two weeks. Time to check the state of things.

```bash
$ node scripts/vibe-check.mjs

Vibe Check — running...

❌ Files missing REQ tags (3):
   - src/components/AdminPanel.tsx
   - src/lib/analytics.ts
   - src/pages/debug.tsx

❌ Unknown REQ IDs referenced in code (1):
   REQ-FLOW-099  (referenced in src/flows/preview.tsx — does not exist
                 in requirements-index.json)

❌ Implemented requirements missing from Traceability.md (1):
   - REQ-API-002

⚠️  BRD/JSON status mismatch (1):
   - REQ-FLOW-003: BRD says "Implemented", JSON says "in-progress"

Vibe Check failed. 4 errors, 1 warning.
```

**What this tells the PM:**

- The agent (or the PM directly) created three files without governance — they need REQ tags or to be deleted.
- A typo or hallucinated REQ ID slipped in. Fix or create the real REQ.
- An implemented requirement was never traced to its files.
- The BRD and machine-readable index disagree about a status. One of them is stale.

**Fix time: ~10 minutes.** Without the audit, this drift would have compounded for another two weeks.

---

## Example 4: Out-of-scope as a feature, not a failure

**Context:** PM asks for nine speculative features in a brainstorming chat. Most are interesting. None are urgent.

The agent logs all of them in `Out-of-Scope.md`:

```markdown
## Logged out-of-scope requests

| Date       | Request                              | Reasoning                       | Status   |
|------------|--------------------------------------|---------------------------------|----------|
| 2026-05-08 | Bulk-import surveys from CSV         | Not in v1 BRD; revisit post-MVP | Logged   |
| 2026-05-08 | Sentiment analysis on responses      | Not in v1 BRD; needs DEC entry  | Logged   |
| 2026-05-08 | White-label theming                  | Out of scope; deferred          | Logged   |
| ...        | ...                                  | ...                             | ...      |
```

Two months later, when the PM asks "what did we say no to?" — the answer is one file away. Several of these may be promoted to real REQs in v2. The kit makes that promotion frictionless.

---

## Example 5: Accessibility check before "done"

**Context:** PM is about to call REQ-FLOW-002 done.

PM invokes the accessibility prompt: `@workspace use .github/prompts/accessibility-review.prompt.md`.

The agent walks the checklist against the implemented page:

> - ✅ All form fields have associated `<label>` elements
> - ✅ Color contrast on primary CTA: 7.2:1 (passes WCAG AA)
> - ⚠️  Step indicator uses color alone to denote current step — add a visible text label
> - ❌ Cancel button is reachable by tab but has no visible focus ring
> - ✅ Errors are announced via `aria-live="polite"` region
>
> Two issues to fix before this REQ can be marked Implemented.

The PM fixes the two issues, then marks the REQ implemented. The Accessibility Checklist row gets a date and initials.

**What just happened:** Accessibility didn't get punted to "later." It was a gate, not a phase.

---

## Pattern: how to use the kit day-to-day

A typical flow for a single feature:

1. PM writes a one-line REQ in `requirements-index.json` and a row in the BRD table.
2. PM (or agent) fleshes out the engineering spec in `REQUIREMENTS.md`.
3. Agent implements, with REQ tag at top of each new file.
4. Agent updates `Traceability.md`.
5. PM runs `vibe-check.mjs` to confirm clean.
6. PM runs the accessibility prompt before declaring DoD.
7. Status flips to `implemented` in `requirements-index.json`.

That's it. Six steps, all of them lightweight, all of them reversible. The overhead is small. The clarity dividend is large.
