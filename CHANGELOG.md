# Changelog

All notable changes to Vibe Check for AI PMs.

## 1.1.0 — 2026-06-23

### Added

#### Product and governance model
- Added `docs/PRD.md` as a first-class template, separating business scope in the BRD from product workflows, states, acceptance criteria, and prototype limitations.
- Updated Copilot, Cursor, Claude Code, and `AGENTS.md` contracts to consult the PRD and maintain it when user-visible behavior changes.
- Expanded scope-override and new-feature workflows to require exact planned and final source mappings.
- Added domain-neutral examples and removed source-project-specific terminology from reusable kit guidance.

#### Governance enforcer
- Added registry validation for required fields, duplicate IDs, supported statuses, known categories, and registered source-file existence.
- Added configurable requirement ID patterns and applied them consistently during source scanning.
- Added exact traceability checks for every enforced source file and every registered primary source.
- Required source paths to appear on the traceability row belonging to the requirement tag used by that source file.
- Added requirement title alignment between `requirements-index.json` and `REQUIREMENTS.md` headings.
- Added configurable `error`, `warning`, and `off` severities for BRD status consistency, decision formatting, out-of-scope formatting, and empty enforcement scans.
- Added validation for Out-of-Scope entry dates and required reasoning.
- Added a visible warning when configured enforcement roots match no source files, preventing an empty scan from appearing fully governed.
- Expanded skipped generated directories to include common build, cache, and coverage outputs.
- Improved CLI reporting with grouped errors, warnings, requirement totals, source-file totals, and clearer exit behavior.

#### Bootstrap and installation
- Added manual, build, and strict package-script enforcement modes.
- Added repeatable non-interactive installation through `--config path/to/answers.json`.
- Added explicit target-directory installation through `--target path/to/project`.
- Added reliable newline-delimited piped-answer support for shell automation.
- Added validation for unsupported enforcement modes and empty enforcement roots.
- Preserved user-selected enforcement roots and requirement categories when generating configuration.
- Added optional installation choices for Copilot, Cursor, Claude Code, `AGENTS.md`, GitHub Actions, and Husky.

#### Testing and maintenance
- Added a zero-dependency end-to-end self-test runnable with `npm test`.
- Added Windows regression coverage for config-driven setup and piped interactive answers.
- Added fixtures covering strict script wiring, generated configuration, empty scans, incorrect traceability rows, and successful enforcement.
- Added version-consistency verification between `manifest.json` and `package.json`.
- Updated the specification, rebuild prompt, README, installation guide, customization guide, and examples to match the shipped 1.1 behavior.

### Fixed
- Fixed piped bootstrap input terminating after the first prompt with Node exit code 13.
- Fixed generated configuration overwriting the enforcement roots and categories selected during setup.
- Fixed enforcement-root matching so configured glob patterns govern the intended files.
- Fixed source scanning so custom requirement ID patterns are honored.
- Fixed traceability validation that previously accepted a requirement ID and source path appearing anywhere in the document, even on unrelated rows.
- Fixed silent zero-file scans that could give a false impression of complete governance coverage.
- Fixed specification drift around PRD support, cross-agent files, automation, shipped checks, and completed acceptance criteria.

### Changed
- Bumped the kit and manifest version from 1.0.0 to 1.1.0.
- Fresh installs use stronger governance defaults while existing 1.0 configurations remain compatible through legacy toggle handling and default values.
- Agent contracts now require exact source mappings, current registry statuses, PRD updates for user-visible behavior, and accessibility review for UI changes.
- The enforcer now treats structured registry and traceability data as authoritative rather than relying primarily on broad text presence checks.
- Documentation now describes Vibe Check as configurable enforcement rather than only a build-time gate.

### Migration notes
- Existing 1.0 projects can continue using their current configuration; newly introduced settings have compatible defaults.
- Set `checks.emptyEnforcementSeverity` to `"error"` if a zero-file scan must block mature repositories.
- Add `docs/PRD.md` and configure `docs.prd` to adopt the BRD/PRD separation.
- Run `node scripts/vibe-check.mjs --warn-only` when introducing the stricter checks to an established codebase.
- Run `npm test` in the kit repository to verify bootstrap and enforcement behavior after future changes.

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
