<!-- Vibe Check kit v1.0.0 — Accessibility Checklist template -->

# Accessibility Checklist — {{PROJECT_NAME}}

> WCAG 2.1 AA-aligned. Walked before declaring any UI-touching REQ "Implemented." Linked to REQ-UX-002.

> To swap standards (WCAG 2.2, Section 508, EN 301 549), replace this file's contents and update the linked REQ in `requirements-index.json`.

---

## How to use

1. When reviewing a UI change, walk the applicable rows.
2. Mark each: ✅ Pass · ⚠️ Warning · ❌ Fail · N/A
3. Note the date and REQ ID(s) verified.
4. Failures must be fixed before DoD.

---

## Checklist

### Perceivable

| # | Item | WCAG | Notes |
|---|---|---|---|
| P1 | All non-text content has text alternatives (alt text, aria-label) | 1.1.1 | |
| P2 | Captions provided for prerecorded audio/video | 1.2.2 | N/A if no media |
| P3 | Information and relationships preserved when CSS disabled | 1.3.1 | |
| P4 | Meaningful sequence (logical reading order) | 1.3.2 | |
| P5 | Color is not the only means of conveying information | 1.4.1 | |
| P6 | Color contrast ≥ 4.5:1 for normal text, ≥ 3:1 for large text | 1.4.3 | |
| P7 | Text resizable up to 200% without loss of content/function | 1.4.4 | |
| P8 | No images of text (use real text) | 1.4.5 | |
| P9 | Reflow at 320 CSS px width without horizontal scrolling | 1.4.10 | |
| P10 | Non-text contrast ≥ 3:1 (icons, borders, focus indicators) | 1.4.11 | |

### Operable

| # | Item | WCAG | Notes |
|---|---|---|---|
| O1 | All functionality available via keyboard | 2.1.1 | |
| O2 | No keyboard traps | 2.1.2 | |
| O3 | No content flashes more than 3 times per second | 2.3.1 | |
| O4 | Skip-to-main-content link or equivalent | 2.4.1 | |
| O5 | Page titled descriptively | 2.4.2 | |
| O6 | Focus order is logical | 2.4.3 | |
| O7 | Link purpose clear from link text or context | 2.4.4 | |
| O8 | Multiple ways to find pages (nav, search, sitemap) | 2.4.5 | |
| O9 | Headings and labels descriptive | 2.4.6 | |
| O10 | Visible focus indicator | 2.4.7 | |

### Understandable

| # | Item | WCAG | Notes |
|---|---|---|---|
| U1 | Page language declared (`<html lang="...">`) | 3.1.1 | |
| U2 | No unexpected context changes on focus or input | 3.2.1, 3.2.2 | |
| U3 | Consistent navigation across pages | 3.2.3 | |
| U4 | Consistent identification of UI components | 3.2.4 | |
| U5 | Form errors identified clearly | 3.3.1 | |
| U6 | Form fields have visible labels | 3.3.2 | |
| U7 | Error suggestions provided when possible | 3.3.3 | |
| U8 | Error prevention for legal/financial/data submissions | 3.3.4 | |

### Robust

| # | Item | WCAG | Notes |
|---|---|---|---|
| R1 | Valid HTML / no duplicate IDs | 4.1.1 | |
| R2 | Name, role, value programmatically determinable for all UI components | 4.1.2 | |
| R3 | Status messages announced via ARIA live regions | 4.1.3 | |

---

## Verification log

| Date | REQ ID(s) verified | Reviewer | Result |
|---|---|---|---|
| _TODO_ | _TODO_ | _TODO_ | _TODO_ |
