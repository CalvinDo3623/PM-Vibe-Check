# Install Guide

Two paths. Pick whichever matches your comfort level.

---

## Prerequisites

- A project folder you want to add Vibe Check to (can be empty or existing)
- One of the supported AI coding tools (GitHub Copilot, Cursor, Claude Code)
- Optionally: Node.js 18+ if you want the script-based install

---

## Path A — Manual (drag-and-drop)

Best if you don't want to run scripts or you're not familiar with Node.

### Steps

1. **Download this kit.** On the GitHub repo, click **Code → Download ZIP**. Unzip.
2. **Copy templates into your project.** Take the entire contents of `vibe-check/templates/` and copy them into the root of your project. You should now have:
   ```
   your-project/
     .github/
       copilot-instructions.md
       prompts/...
       workflows/vibe-check.yml
     .husky/pre-commit
     docs/
       BRD.md, PRD.md, REQUIREMENTS.md, Traceability.md, Decisions.md,
       Out-of-Scope.md, Accessibility-Checklist.md,
       Functional-Requirements-Handoff.md, requirements-index.json
     scripts/vibe-check.mjs
     vibe-check.config.json
     AGENTS.md
     CLAUDE.md
     .cursorrules
   ```
3. **Delete agent files you don't use.** If you only use GitHub Copilot, delete `.cursorrules`, `CLAUDE.md`, and `AGENTS.md`. Keep only what your tool reads.
4. **Replace placeholders.** Find-and-replace `{{PROJECT_NAME}}` across all files with your actual project name.
5. **Tweak the config.** Open `vibe-check.config.json` and update `enforcement.roots` to point at the folders in your project that contain code requiring REQ tags.
6. **Fill in the BRD.** Open `docs/BRD.md` and write your project's intent and scope. The skeleton walks you through it.

### Optional

- **Add an npm script.** In `package.json`, add `"vibe-check": "node scripts/vibe-check.mjs"` to the `scripts` block. Then you can run `npm run vibe-check`.
- **Enable husky.** Run `npm install --save-dev husky`, then `npx husky init`. The pre-commit file is already there.

---

## Path B — Bootstrap script

Best if you want everything wired up automatically. Requires Node.js 18+.

### Steps

1. **Clone or download this kit** somewhere on your machine.
2. **From inside your project folder**, run:
   ```bash
   node /path/to/vibe-check/init.mjs
   ```
3. **Answer the prompts:**
   - Project name
   - Project type (prototype / internal-tool / other)
   - Folders that need REQ tags (default: `src/**`)
   - Enforcement mode (manual / build / strict)
   - Which agent tools you use (Copilot, Cursor, Claude Code)
   - Install GitHub Action? (y/n)
   - Install husky pre-commit? (y/n)
4. **Done.** The script copies templates, fills placeholders, generates your config, and prints a next-steps checklist.

### Repeatable non-interactive install

Create an answers file:

```json
{
  "projectName": "My Project",
  "projectType": "prototype",
  "enforcementRoots": ["src/**"],
  "extraCategories": ["APP"],
  "enforcementMode": "strict",
  "installCopilot": true,
  "installCursor": false,
  "installClaude": false,
  "installAgents": true,
  "installWorkflow": true,
  "installHusky": false,
  "overwrite": false
}
```

Then run:

```bash
node /path/to/vibe-check/init.mjs \
  --config ./vibe-check.answers.json \
  --target /path/to/project
```

Relative config paths resolve from the current directory. `--target` is optional and defaults to the current directory.

---

## After install — the first 10 minutes

1. **Open `docs/BRD.md`** and write your project's intent. Even one paragraph is enough to start.
2. **Open `docs/PRD.md`** and describe the initial workflow and acceptance baseline.
3. **Add your first real REQ to `docs/requirements-index.json`.** Use the seeded `REQ-GOV-001/002/003` as templates.
4. **Open a chat with your AI agent** and ask it to read `.github/copilot-instructions.md` (or whichever file applies). It will pick up the contract automatically on subsequent turns.
5. **Try it.** Ask the agent to build something not in the BRD. Watch it push back. That's the kit working.

---

## Verifying it's working

Run the enforcer:

```bash
node scripts/vibe-check.mjs
```

Expected on a fresh install: it exits successfully with a warning when no files match the configured enforcement roots. This prevents a zero-file scan from looking fully governed. As you add code, the script will fail until you add REQ tags and exact traceability mappings.

---

## Uninstall

Delete the files you copied in. There's no global state, no dependencies in your `node_modules`. The kit is purely additive.
