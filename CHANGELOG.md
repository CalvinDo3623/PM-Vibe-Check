# Changelog

All notable changes to Vibe Check for AI PMs.

## 1.0.0 — 2026-05-08

Initial release.

### Added
- Agent contracts for GitHub Copilot, Cursor, Claude Code, and the cross-tool `AGENTS.md` standard
- Living docs templates: BRD, Requirements, Traceability, Decisions, Out-of-Scope, Accessibility Checklist, Functional Requirements Handoff
- `requirements-index.json` machine-readable canonical requirements list
- Build-time enforcer (`scripts/vibe-check.mjs`) with config-driven behavior
- GitHub Action workflow + husky pre-commit hook
- Four reusable prompt templates (new-feature, scope-override, audit-traceability, accessibility-review)
- Interactive `init.mjs` bootstrap script
- Kit documentation: PHILOSOPHY, INSTALL, CUSTOMIZING, EXAMPLES, PROMPT-LIBRARY
