# Vibe Check for AI PMs

> *Vibe coding gets you a prototype. This keeps your agent honest while you build it.*

A drop-in **governance starter kit** for product managers prototyping software with AI coding agents (GitHub Copilot, Cursor, Claude Code, etc.). Living BRD, requirement traceability, and an agent contract that pushes back when you go off-scope.

**Take what fits. Ignore what doesn't.** This is a starting point, not a rulebook.

---

## The problem

AI coding agents are fast. They are also exceptional at:

- Drifting from your original intent
- Adding behaviors you never asked for
- Forgetting accessibility
- Leaving zero audit trail of *why* anything exists

Three weeks in, you have a prototype that works, kind of, and you cannot explain half of it. That's the **vibe coding tax**.

## What you get

Three lightweight layers you can adopt all together or à la carte:

| Layer | What it does |
|---|---|
| **Agent contract** | Tells your AI agent the rules of engagement. Reads BRD before coding. Refuses scope creep without explicit override. Maps every change to a requirement ID. |
| **Living docs** | A small set of markdown files (BRD, PRD, Requirements, Traceability, Decisions, Out-of-Scope, Accessibility) that stay in sync with code as you build. |
| **Configurable enforcement** | A zero-dependency Node script that validates requirement tags, registry integrity, exact source mappings, requirement contracts, decisions, and scope logs. |

## What it looks like in practice

```text
You:    Add a dark mode toggle to the settings page.
Agent:  I checked BRD.md and REQUIREMENTS.md. There's no requirement
        covering theming. This is out of scope.

        Want to add a scope override? If yes, I'll create REQ-UX-003,
        update BRD/REQUIREMENTS/Traceability/Decisions, then implement.
        Otherwise I'll log this in Out-of-Scope.md and move on.
```

That's the kit working as intended.

---

## 60-second install

You have two paths. Pick the one that matches your comfort level.

### Path A — Drag-and-drop (no scripting required)

1. Click **Code → Download ZIP** on this repo.
2. Unzip it.
3. Copy everything inside `templates/` into the root of your new project.
4. Open `.github/copilot-instructions.md` and replace `{{PROJECT_NAME}}` with your project name.
5. Open `vibe-check.config.json` and tweak the `enforcement.roots` to match your folder structure.

Done. Your AI agent will now follow the contract.

### Path B — Run the bootstrap script

Requires Node.js 18+.

```bash
# From inside your new project folder
node /path/to/vibe-check/init.mjs
```

The script asks a few setup questions, copies and customizes files automatically, and lets you choose manual, build, or strict enforcement.

For repeatable or CI-driven setup, provide an answers file:

```bash
node /path/to/vibe-check/init.mjs --config ./vibe-check.answers.json --target .
```

See `docs/INSTALL.md` for the answer-file schema.

---

## Supported AI coding tools

The kit ships with instruction files for the major agents. Use whichever you have:

| Tool | File |
|---|---|
| GitHub Copilot (VS Code) | `.github/copilot-instructions.md` |
| Cursor | `.cursorrules` |
| Claude Code (CLI) | `CLAUDE.md` |
| Cross-tool standard | `AGENTS.md` |

All four files contain the same governance contract. Delete the ones you don't use.

---

## Status & maintenance

This kit is maintained as time permits. PRs and issues welcome, but no SLA.

It is **a starting point**, not gospel. Fork it. Strip out what doesn't apply to you. Add categories that do. The whole point is that you customize it.

## License

MIT. See [LICENSE](./LICENSE). Use it, modify it, ship it commercially — just keep the copyright notice.

## Credits

Built by [Calvin Do](https://www.linkedin.com/in/calvindo/) after one too many "wait, why did you build that?" moments mid-prototype.
