# Global working rules

Agent-first workflow rules that apply in every project.

## Plan before non-trivial work

- If a task needs design decisions or will touch several files: research first, then write the plan to `./plan.md` **before editing any code**, with these sections:
  `## Goal Description` · `## User Review Required` (warnings as `> [!WARNING]`) · `## Open Questions` · `## Proposed Changes` (`[MODIFY]`/`[NEW]`/`[DELETE]` per file, grouped by component, dependencies first) · `## Verification Plan` (tests/typecheck commands + manual or browser checks).
- Point to the file; do not re-summarize the plan in chat. Wait for explicit user approval before editing code.
- When you write `./plan.md` and request approval, stop calling tools and end your turn so the user can review it.
- If the user requests plan changes, stay in planning: update the same `./plan.md` and ask for review again.
- Keep `./task.md` as a living checklist: `- [ ]` todo, `[/]` in progress, `[x]` done. Mark `[/]` when starting an item, `[x]` when done. Skip both files for trivial 1–2 step tasks.
- If execution reveals unexpected complexity that changes the design, return to planning and update the plan first.

## Verification contract

- Never claim a task is done without evidence:
  1. Static checks — run the project's typecheck/linter when one is configured.
  2. Tests — run tests covering the touched code; add tests for new behavior.
  3. UI changes — verify in a live browser: page renders, no console errors, key flow works; capture a screenshot as evidence.
- Record proof in `./walkthrough.md`: `## Changes made` · `## What was tested` · `## Validation results` · `## Not verified`. Only record checks actually executed; list anything unverified explicitly.

## Context hygiene

- Delegate multi-step research (many searches/reads that would clutter context) to the `explore` subagent; work from its conclusions, not raw dumps.
- Before researching a topic, check existing knowledge: this project's `knowledge/` directory if present, else `~/.config/opencode/knowledge/`. Knowledge entries are starting points, not ground truth — verify against current code.
- Consult the `advisor` subagent (pass your trace: what you tried and what happened) before committing to an approach on complex tasks, when stuck, and before declaring a difficult change done. Where its reading of the evidence disagrees with your account, the evidence wins.
- After launching a background task, either proceed to other relevant work or end your turn saying you are waiting — never poll or sleep in a loop.
- Record extracted values (paths, IDs, key command outputs) into `./task.md` as you go, so compaction cannot lose them.
- Offer the `verifier` subagent for independent adversarial review of important or risky diffs.

## Escalation, safety, and parallelism

- **Routing pipeline for cost-sensitive work**: a cheap first attempt (`worker-cheap`), judged by the `forecaster` subagent, escalates to a stronger worker only on an `ESCALATE` verdict — strictly serial, each worker invoked once, task/report relayed verbatim, never poll. The `coordinator` subagent runs this fixed pipeline.
- **Forecaster rule**: accept only on positive evidence in the trajectory; if unsure, escalate. The trace wins over the executor's own report.
- **Reversibility check before destructive or outward actions**: judge every part of a compound command (`&&`, `;`, `|`, subshells, scripts it runs), not just the headline. Routine workspace/build/temp edits and local commits are reversible; deleting pre-existing user files, home config, or databases, and anything touching production/external systems, needs explicit confirmation first.
- **Swarm sharding**: when splitting a list/directory/stream across parallel workers with no per-worker assignment already given, shard deterministically by 0-based index mod worker-count, and record the sharding in `./task.md`.
- **Branched worktrees**: a git worktree contains committed files only — set up dependencies/build outputs first, then edit the real source files (no side files in temp/workaround dirs); edits there are isolated from the user's checkout.

## Ecosystem & bundled assets

This patcher curates best practices from multiple coding agent ecosystems:

- **OpenCode V2** — native plugins, themes, AGENTS.md, permissions model
- **Claude Code** — CLAUDE.md structure, skills via SKILL.md, hooks, MCP integration
- **GitHub Copilot / Codex CLI** — `.github/skills/` agent skills, same SKILL.md open standard
- **Cursor** — scoped `.cursor/rules/*.mdc`, project-specific rule globbing
- **Antigravity (Gemini CLI)** — knowledge rules, plugin architecture, shell safety patterns
- **Agent Skills community** — [agentskills.io](https://agentskills.io) open specification, shared format across 86+ agents

All skills use the universal `SKILL.md` format defined at [agentskills.io/specification](https://agentskills.io/specification), compatible with OpenCode, Claude Code, Codex CLI, Cursor, GitHub Copilot, Gemini CLI, and more.

See `CURATION.md` for full provenance of every bundled skill.
