<div align="center">
  <br>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/images/banner.svg">
    <img src="assets/images/banner.svg" alt="opencode-boost banner" width="100%">
  </picture>
  <br>
  <p>
    <a href="https://github.com/sajjadmosaheb/opencode-boost/actions/workflows/ci.yml"><img src="https://github.com/sajjadmosaheb/opencode-boost/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License"/></a>
    <a href="https://github.com/anomalyco/opencode"><img src="https://img.shields.io/badge/OpenCode_V2-compatible-brightgreen" alt="OpenCode V2"/></a>
    <img src="https://img.shields.io/badge/OS-linux%20%7C%20macOS%20%7C%20Windows-lightgrey" alt="Cross-platform"/>
    <img src="https://img.shields.io/badge/LTS-Node_18%2B%20%7C%20Bun-success" alt="Node 18+"/>
    <img src="https://img.shields.io/badge/skills-174-8A2BE2" alt="174 curated skills"/>
  </p>
  <br>
  <p>
    <a href="#-quick-start"><b>Quick Start</b></a> •
    <a href="#-whats-included"><b>What's Included</b></a> •
    <a href="#-skills"><b>Skills</b></a> •
    <a href="#-configuration"><b>Configuration</b></a> •
    <a href="#-plugins"><b>Plugins</b></a> •
    <a href="#-faq"><b>FAQ</b></a>
  </p>
  <br>
</div>

> **Created by [Sajjad Mosaheb](https://github.com/sajjadmosaheb)** — OpenCode enthusiast and AI tooling explorer.

---

**opencode-boost** automatically upgrades your [OpenCode](https://opencode.ai) V2 installation with the best of what the AI coding agent ecosystem has to offer. It blends proven patterns from:

- 🌀 **OpenCode V2** — native plugins, themes, and permissions
- 🟣 **Claude Code** — `CLAUDE.md` structure, MCP integration, hooks
- 🔵 **GitHub Copilot / Codex CLI** — universal `SKILL.md` agent skills
- 🟢 **Cursor** — scoped rules, project-specific configurations
- 🔴 **Antigravity (Gemini CLI)** — knowledge rules, shell safety patterns
- ⚪ **Agent Skills community** ([agentskills.io](https://agentskills.io)) — open standard, 86+ compatible runtimes

> **No lock-in.** Every bundled skill follows the open [`SKILL.md`](https://agentskills.io/specification) format, compatible with OpenCode, Claude Code, Codex CLI, Cursor, GitHub Copilot, Gemini CLI, and 80+ other agents.

---

## 🚀 Quick Start

### Linux / macOS

```bash
git clone https://github.com/sajjadmosaheb/opencode-boost.git
cd opencode-boost
./install.sh                # Apply all upgrades
./install.sh --dry-run      # Preview without changes
./install.sh --status       # See current patcher status
```

### Windows

```cmd
git clone https://github.com/sajjadmosaheb/opencode-boost.git
cd opencode-boost
install.bat                  # Apply all upgrades
install.bat --dry-run        # Preview without changes
install.bat --status         # See current patcher status
```

### Via PowerShell

```powershell
.\install.ps1                # Apply all upgrades
.\install.ps1 -DryRun        # Preview without changes
.\install.ps1 -Status        # See current patcher status
```

### Flags

| Flag | Description |
|------|-------------|
| `--help` | Show full help |
| `--dry-run` | Preview changes without applying |
| `--yes` | Skip confirmation prompts |
| `--no-theme` | Skip Modus theme installation |
| `--no-plugins` | Skip plugin configuration |
| `--config-dir <path>` | Custom OpenCode config directory |
| `--rollback [timestamp]` | Restore latest or specific backup |
| `--status` | Show patcher status without applying |

### Requirements

- **OpenCode V2** installed (desktop or CLI)
- **Node.js >= 18** or **Bun** — the patcher is pure JavaScript, zero npm dependencies

### After Installation

```bash
# Restart OpenCode to reload configuration
opencode service restart

# Verify plugins loaded
opencode plugin list

# Desktop app: select "Modus" in Settings → Appearance
```

---

## 📦 What's Included

| Component | Details |
|-----------|---------|
| **174 curated skills** | Drawn from 7 open-source collections + 5 original MIT document/paper skills (MIT / Apache-2.0 / BSD) |
| **5 specialized subagents** | `advisor`, `coordinator`, `forecaster`, `verifier`, `worker-cheap` |
| **7 slash commands** | `/plan`, `/goal`, `/grill-me`, `/learn`, `/review-agent`, `/swarm`, `/walkthrough` |
| **Global `AGENTS.md` & knowledge base** | Plan-before-edit, verification contract, and context hygiene rules |
| **Modus theme** | Light + dark TUI theme (V2 format), crisp and accessible |
| **opencode-pty/v2 plugin** | Background dev server management, auto-configured |
| **Safe config merge** | Never overwrites `providers`, `model`, or `$schema` |
| **Auto-backup & rollback** | Full config backup before any change, path-safe rollback supported |
| **24 read-only shell permissions** | Non-destructive inspection commands pre-allowed safely |
| **Cross-platform installers** | `.sh` / `.bat` / `.ps1` — same zero-dependency JS patcher, any OS |

## 🧠 Skills

All **174** open-source skills are bundled in the repository at `assets/skills/`. They follow the open [`SKILL.md`](https://agentskills.io/specification) format.

### What you get

| Category | Skills | Sources |
|----------|--------|---------|
| **Universal utilities & documents** | 30 core skills | Verification, safety, Office/PDF (`office-docx`, `office-xlsx`, `office-pptx`, `pdf-tools`, `paper-decomposition`), UI/UX, Cloudflare basics, open literature search |
| **Engineering workflow** | 16 skills | addyosmani: code review, TDD, performance, CI/CD, accessibility, shipping |
| **Meta-cognition** | 3 skills | obra: brainstorming, systematic debugging, git worktrees |
| **Go development** | 18 skills | samber: concurrency, testing, performance, security, CLI, design patterns |
| **Rust development** | 2 skills | morganlinton: best practices, review |
| **Full-stack / DevOps / Data** | 40 skills | wshobson: architecture, TypeScript, React, Kubernetes, Terraform, Spark, RAG |
| **Statistics & Data Science** | 25 skills | K-Dense-AI: scikit-learn, Polars, Bayesian stats, visualization, academic writing |
| **Codex Ported Subagents** | 40 skills | jshsakura: API design, backend, frontend, devops, debugging, Docker, Kubernetes, data science, product management |

> 📖 Full provenance in [`CURATION.md`](./CURATION.md) — every skill with source, license, and rationale.

## ⚙️ Configuration

The patcher updates your OpenCode config (typically `~/.config/opencode/opencode.jsonc`) by:

1. **Merging config additions** — adds new sections without overwriting `providers`, `model`, or `$schema`
2. **Adding plugins** — installs `opencode-pty/v2` for background dev servers
3. **Adding permissions** — 24 read-only shell permissions for common safe commands
4. **Setting theme** — configures Modus TUI theme (light + dark)
5. **Backing up** — saves a timestamped copy before any modification

### Safe merge rules

- `providers` — **never touched** (your API keys stay safe)
- `model` — **never overwritten** (keep your preferred default)
- `$schema` — **never changed** (config schema pointer preserved)
- `permissions` — **deduplicated** (new entries added, existing kept)
- `plugins` — **deduplicated** (new plugins appended, existing preserved)
- Top-level objects — **merged recursively** (missing keys added, existing sub-keys updated)

## 🔌 Plugins

### Bundled: `opencode-pty/v2`

Manages background dev servers (Vite, Next.js, `wrangler dev`, etc.) from within OpenCode.

```jsonc
{
  "plugins": [{
    "package": "opencode-pty/v2",
    "options": { "autostart": false }
  }]
}
```

### Optional plugins (documented, not bundled)

| Plugin | Where to get it | What it does |
|--------|-----------------|--------------|
| `agent-notifications` | `opencode plugin add agent-notifications` | Desktop alerts on long operations |
| `honcho` or `codemem` | GitHub | Persistent memory / session state |
| `command-inject` | `opencode plugin add command-inject` | Auto-discovers project `run`/`test` commands |
| `skills-collection` | `opencode plugin add skills-collection` | 2400+ auto-synced skills from awesome-skills |
| `FlowDeck` | GitHub | Multi-agent orchestration workflows |
| `cache-stats` | `opencode plugin add cache-stats` | Cache hit/miss visibility |


## ❓ FAQ

### Is this compatible with my existing OpenCode config?

**Yes.** The patcher uses a safe merge strategy that never overwrites `providers`, `model`, or `$schema`. Your existing skills, plugins, and permissions are preserved. Backups are created before any change.

### I don't want the Modus theme. Can I skip it?

```bash
./install.sh --no-theme
```

### I don't want the pty plugin. Can I skip it?

```bash
./install.sh --no-plugins
```

### How do I roll back?

```bash
./install.sh --rollback                        # restore latest backup
./install.sh --rollback 2026-12-22T12-00-00-000Z  # restore specific backup
```

Backups are stored at `~/.config/opencode/.opencode-boost/backups/<timestamp>/`.

### Which OpenCode version is required?

OpenCode V2 (any release). The patcher reads and writes the V2 `opencode.jsonc` format. Check with `opencode --version`.

### Can I contribute my own skills?

Absolutely! See [`CURATION.md`](./CURATION.md) for the skill structure. Open a PR adding your skill to `assets/skills/<name>/SKILL.md` and update CURATION.md.

### What about Antigravity skills?

Antigravity-inspired workflow patterns are included as **one source among many**, with all platform-coupled/sidecar-dependent skills removed. The patcher blends portable patterns from Claude Code, Codex CLI, Cursor, Copilot, Gemini CLI, and the open Agent Skills community — see [`CURATION.md`](./CURATION.md) for provenance.

### How is this different from `awesome-opencode` or `awesome-skills`?

This patcher is curated — 174 open-source skills selected from 7+ sources (plus 5 first-party MIT skills for Office, PDF, and paper decomposition), not a listing of thousands. It also bundles a zero-dependency patcher CLI, 5 subagents, 7 slash commands, cross-platform installers, a Modus V2 theme, plugin configuration, and safe JSONC config merging with rollback. It's a **turnkey supercharge**, not a directory.

---

## 📄 License

MIT © Contributors — see [`LICENSE`](./LICENSE).

---

<div align="center">
  <small>Built with ❤️ from the OpenCode community. Not affiliated with any single vendor.</small>
</div>
