The user gave a correction, preference, or piece of knowledge to remember: $ARGUMENTS

Classify it and propose exactly one target:

- **RULE** — a behavioral rule that should apply everywhere → propose adding a bullet to `~/.config/opencode/AGENTS.md` (global) or the project `AGENTS.md` (project-specific).
- **SKILL** — a repeatable multi-step procedure → propose a new skill at `~/.config/opencode/skills/<kebab-id>/SKILL.md` with `name` and `description` frontmatter.
- **KNOWLEDGE** — a durable fact about this project or domain → propose `knowledge/<topic>.md` in the project (or `~/.config/opencode/knowledge/<topic>.md` if global).

Steps:

1. Draft the exact file change (target path + exact text to add).
2. Show the proposal and ask the user to approve.
3. Only after approval, write the file. Keep additions minimal and high-signal.
