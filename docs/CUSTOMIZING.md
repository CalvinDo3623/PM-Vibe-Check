# Customizing Vibe Check

The kit ships with opinionated defaults. Here's how to bend them to your project.

---

## Adding a new requirement category

Categories are the prefixes in REQ IDs (e.g., `REQ-GOV`, `REQ-UX`, `REQ-API`).

1. Open `vibe-check.config.json`.
2. Add the new category to the `requirements.categories` array:
   ```json
   "categories": ["GOV", "UX", "API", "WIZ"]
   ```
3. (Optional) Add the same category to `docs/requirements-index.json`'s `categories` array so the agent and enforcer agree.
4. Now you can create requirement IDs like `REQ-FEATURE-001`.

The enforcer will reject any REQ ID whose category isn't in this list.

---

## Disabling specific checks

In `vibe-check.config.json`, the `checks` block toggles each enforcement rule:

```json
"checks": {
  "requireConfiguredDocs": true,
  "requireTraceabilityForImplemented": true,
  "requireSourceTraceability": true,
  "requirePrimarySourceTraceability": true,
  "requireSourceFilesExist": true,
  "requireRequirementHeadings": true,
  "requireBrdJsonStatusMatch": true,
  "brdJsonStatusSeverity": "error",
  "requireDecisionFormat": true,
  "decisionFormatSeverity": "error",
  "requireOutOfScopeFormat": true,
  "outOfScopeFormatSeverity": "error"
}
```

Boolean checks can be set to `false`. Format checks accept `"error"`, `"warning"`, or `"off"` severity. This is useful when migrating an existing project.

`emptyEnforcementSeverity` controls what happens when no source files match the configured roots. The default is `"warning"`; use `"error"` in mature repositories where an empty scan always indicates a configuration mistake.

You can also run with `--warn-only` to convert all failures to warnings:

```bash
node scripts/vibe-check.mjs --warn-only
```

---

## Changing enforcement scope

By default, only files under `src/**` need REQ tags. Edit `vibe-check.config.json`:

```json
"enforcement": {
  "roots": ["app/**", "lib/components/**"],
  "fileExtensions": [".ts", ".tsx", ".vue"],
  "requireReqTagPerFile": true
}
```

Set `requireReqTagPerFile: false` if you only want to validate that *referenced* REQ IDs exist, without requiring every file to have one.

---

## Swapping the accessibility standard

The default `Accessibility-Checklist.md` is WCAG 2.1 AA aligned. To swap:

1. Open `docs/Accessibility-Checklist.md`.
2. Replace its contents with your standard of choice (WCAG 2.2, Section 508, EN 301 549, custom internal).
3. Update REQ-UX-002 in `requirements-index.json` to reference the new standard.
4. Update `.github/prompts/accessibility-review.prompt.md` to reflect the new checklist structure.

---

## Adapting agent files for other tools

The kit ships four agent files. They contain identical content but live at different paths because each tool reads a different file.

| Tool | File path |
|---|---|
| GitHub Copilot | `.github/copilot-instructions.md` |
| Cursor | `.cursorrules` |
| Claude Code (CLI) | `CLAUDE.md` |
| Cross-tool standard | `AGENTS.md` |

If a new tool emerges, copy any of the existing files to the new tool's required path. Keep them in sync — or pick one as the canonical source and have the others reference it (`See .github/copilot-instructions.md`).

---

## Adding custom checks to the enforcer

`scripts/vibe-check.mjs` is intentionally simple Node code with no dependencies. To add a check:

1. Open `scripts/vibe-check.mjs`.
2. Find the section labeled `// --- CHECKS ---`.
3. Add a new check function. Pattern:
   ```js
   function checkMyCustomRule(context) {
     if (someBadCondition) {
       context.failures.push("Custom rule violated: ...");
     }
   }
   ```
4. Call it from `runChecks(context)`.
5. Add a corresponding toggle to `vibe-check.config.json`'s `checks` block.

---

## Removing the husky hook

If you want the GitHub Action enforcement but not the local pre-commit:

1. Delete `.husky/pre-commit`.
2. Remove `"prepare": "husky"` from `package.json`.

---

## Running the kit on an existing codebase (migration)

If you're adopting Vibe Check on a project that already has hundreds of files:

1. Install the kit.
2. Set `enforcement.roots` to a small starting subset (e.g., one module).
3. Add REQ tags + populate the BRD for that module.
4. Expand the roots over time.
5. Use `--warn-only` until you're ready to enforce hard.

This avoids the "1,000 errors on day one" problem.

---

## Stripping the kit down

If the kit feels heavy for your project, here's what's safe to remove:

- **All four agent files except the one you use.** Keep one.
- **Functional-Requirements-Handoff.md.** Skip if you don't hand off to engineers.
- **Out-of-Scope.md.** Optional — reduces friction if you don't track rejections.
- **Accessibility-Checklist.md.** Skip for non-UI projects.
- **GitHub Action.** Skip if you don't use GitHub.
- **Husky.** Skip if you don't want pre-commit hooks.

The minimum viable Vibe Check is:
- One agent file
- `BRD.md`
- `requirements-index.json`
- `Traceability.md`
- `vibe-check.mjs` + config

That's it. Five files. Everything else is upgrade.

---

## Enforcement modes

The installer can wire package scripts in three ways:

- `manual`: adds only `npm run vibe-check`
- `build`: also prepends Vibe Check to the existing build script
- `strict`: prepends it to existing dev, build, type-check, and test scripts

You can change this manually later by editing `package.json`.
