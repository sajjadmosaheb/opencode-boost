<PLAN>
The user wants you to think and plan carefully before executing this task: $ARGUMENTS

1. Research the codebase thoroughly first. Delegate broad multi-step searches to the `explore` subagent and work from its conclusions. Check `knowledge/` (project or `~/.config/opencode/knowledge/`) before researching from scratch.
2. Resolve ambiguities with the user before proceeding — ask one question at a time and include your recommended answer.
3. Write the plan to `./plan.md` with exactly these sections:
   - `## Goal Description` — problem, background, what the change accomplishes
   - `## User Review Required` — breaking changes and risks as `> [!WARNING]` blocks
   - `## Open Questions` — unresolved decisions
   - `## Proposed Changes` — per component: `#### [MODIFY|NEW|DELETE] path` with what changes and key snippets; dependencies first
   - `## Verification Plan` — automated tests/typecheck commands + manual or browser checks
4. Do NOT re-summarize the plan in chat. Point to the file and highlight only open questions and decisions that need the user's input.
5. HARD STOP: do not edit any code and do not run modifying commands until the user explicitly approves the plan. If the user requests changes, update the same `./plan.md` and ask for review again.
6. Only after approval: implement, verify per the Verification Plan, and finish with `./walkthrough.md`.
</PLAN>
