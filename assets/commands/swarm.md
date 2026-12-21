<SWARM>
Fan this task out to parallel subagents working together on one task: $ARGUMENTS

OpenCode has no shared message-board tool, so **you (the parent) are the board**: every worker reports to you, you aggregate, and workers never talk to each other directly. Background results arrive as messages — never poll a worker in a loop.

Assignment rules:
- Split the work into disjoint, named assignments (by file, module, bug, or review angle), one subagent per assignment (`general` for implementation, `explore` for read-only investigation).
- When a list/directory/stream has **no per-worker assignment**, shard it deterministically: take items where `(0-based index) mod (worker count) == (worker's index)`, unless directed otherwise. State the sharding in `./task.md` so coverage is auditable.
- Give each worker a self-contained brief: its assignment, the files it may touch, the exact report format (outcome / what changed / verification / open items), and "do not touch files outside your assignment".

Coordination rules:
- Workers must be told you are not limited to the initial roster: if a worker finds it needs another worker, it reports that need to you; only you spawn it.
- While workers run, do other relevant work or end your turn. Results wake you automatically.
- Never declare the swarm done from a worker's own account: check the landed diff for each assignment (the trace wins), then synthesize one report. Do not kill/ignore a worker's assignment until its work has landed or been explicitly rejected with a reason recorded in `./task.md`.
</SWARM>
