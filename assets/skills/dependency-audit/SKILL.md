---
name: Dependency Audit
description: Probe environment, services, and dependencies before dispatching work on an execution path; return a READY / MISSING / OUTAGE verdict with diagnostic evidence
---

Use this skill before dispatching a team/subagent (or starting a long run) whose execution path depends on services, runtimes, packages, or credentials being present.

## Rules

1. **Probe only what the requirements explicitly name.** Nothing else, ever — no opportunistic installs, upgrades, or fixes outside the named requirements.
2. **Probe, don't assume.** For each requirement run its concrete probe: binary exists and version (`which <tool>`, `<tool> --version`), service/health endpoint responds, package importable/installed, env var *present* (never print its value), file/path exists and is readable.
3. **If you change anything** (e.g. install a named missing package), **re-probe afterwards** and report the post-fix state, not the pre-fix hope.
4. **Never contact the user and never choose a fallback route.** Return exactly one verdict to your caller — `READY`, `MISSING`, or `OUTAGE` — with the diagnostic details per requirement, so the dispatcher decides.

## Report format

Per requirement: `name — probe command — result — evidence excerpt`. End with the single verdict line.

The verdict goes to the caller that dispatched you; listing a fallback ("use X instead") is the dispatcher's decision, not yours.
