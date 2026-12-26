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
    <img src="https://img.shields.io/badge/core_skills-24_(~800_tok)-8A2BE2" alt="24 lean core skills"/>
    <img src="https://img.shields.io/badge/optional_packs-11_(134_total)-blue" alt="134 total skills in 12 packs"/>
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
./install.sh                         # Lean default: core pack (24 skills, ~800 tokens!)
./install.sh --pack python,llm,docs  # Add optional packs you actually use
./install.sh --list-packs            # See all 12 packs + exact token estimates
./install.sh --prune                 # Upgrading from v1.x? Trim old bloat & legacy stubs!
./install.sh --all                   # Install all 134 skills (~4.3k tokens)
./install.sh --status                # Check installed skills & token footprint
```

### Windows

```cmd
git clone https://github.com/sajjadmosaheb/opencode-boost.git
cd opencode-boost
install.bat                          # Lean default: core pack (24 skills, ~800 tokens!)
install.bat --pack python,llm,docs   # Add optional packs
install.bat --list-packs             # See all packs + token estimates
install.bat --prune                  # Upgrading from v1.x? Trim old bloat!
install.bat --status                 # Check status & token footprint
```

### Via PowerShell

```powershell
.\install.ps1                        # Lean default: core pack (~800 tokens)
.\install.ps1 -Pack python,llm,docs  # Add optional packs
.\install.ps1 -ListPacks             # See all packs + token estimates
.\install.ps1 -Prune                 # Trim old v1.x bloat
.\install.ps1 -DryRun                # Preview without changes
.\install.ps1 -Status                # Check status & token footprint
```

### Flags

| Flag | Description |
|------|-------------|
| `--help` | Show full help |
| `--pack <a,b>` | Install `core` + comma-separated optional packs (`--packs` alias) |
| `--only-pack <a,b>` | Install *only* the specified packs (skip implicit `core`) |
| `--all` | Install all 12 packs (134 skills, ~4.3k est. tokens) |
| `--list-packs` | List every pack with skill count and estimated prompt token cost |
| `--prune` | Remove unselected boost / legacy v1.x stub skills (keeps custom user skills!) |
| `--with-websearch` | Enable free keyless TinyFish web search (`websearch.provider = "tinyfish"`) |
| `--with-browser` | Register `blood-browser` MCP server if already installed (`~/.local/bin/blood-browser`) |
| `--install-browser` | Download pinned `blood-browser v0.1.1` (SHA-256 verified) and register MCP |
| `--browser-bin <path>` | Override path to `blood-browser` binary (stored as absolute path) |
| `--dry-run` | Preview changes without applying |
| `--yes` | Skip confirmation prompts |
| `--no-theme` | Skip Modus theme installation |
| `--no-plugins` | Skip plugin configuration |
| `--config-dir <path>` | Custom OpenCode config directory |
| `--rollback [timestamp]` | Restore latest or specific backup |
| `--status` | Show patcher status and estimated prompt token overhead |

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
| **Token-smart skill packs** | **~805 est. tokens** by default (`core`: 24 skills) — down **~95%** from ~15–20k in v1.x! 11 optional packs (134 total) opt-in |
| **5 specialized subagents** | `advisor`, `coordinator`, `forecaster`, `verifier`, `worker-cheap` |
| **7 slash commands** | `/plan`, `/goal`, `/grill-me`, `/learn`, `/review-agent`, `/swarm`, `/walkthrough` |
| **Global `AGENTS.md` & knowledge base** | Plan-before-edit, verification contract, and context hygiene rules |
| **Modus theme** | Light + dark TUI theme (V2 format), crisp and accessible |
| **opencode-pty/v2 plugin** | Background dev server management, auto-configured |
| **Safe config merge** | Never overwrites `providers`, `model`, or `$schema` |
| **Auto-backup & rollback** | Full config backup before any change, path-safe rollback supported |
| **24 read-only shell permissions** | Non-destructive inspection commands pre-allowed safely |
| **Cross-platform installers** | `.sh` / `.bat` / `.ps1` — same zero-dependency JS patcher, any OS |

## 🧠 Skill Packs (Token-Efficient by Design)

OpenCode injects every installed skill's `name` + `description` into the system prompt on every turn. In **v2.0**, `opencode-boost`:

1. **Removed 40 duplicate boilerplate persona stubs** (`code-reviewer`, `debugger`, `python-pro`, etc.) that duplicated real skills while adding ~1.6k tokens of noise.
2. **Tightened all 134 skill descriptions** to crisp, trigger-focused summaries (**≤ 130 chars** each) while keeping the full `SKILL.md` bodies intact.
3. **Split skills into 12 opt-in packs** ([`assets/skills-manifest.json`](./assets/skills-manifest.json)) so you only pay tokens for the stacks you actually use.

| Pack | Skills | ~Tokens | What's inside |
|------|-------:|--------:|---------------|
| **`core` *(default)*** | 24 | **~805** | Universal workflow, verification, safety, debugging, TDD, review, security, git, architecture, CI/CD |
| `python` | 5 | ~162 | `uv`, async Python, pytest, packaging, dependency hygiene |
| `web` | 14 | ~461 | React/Next.js, TypeScript, Node.js, Tailwind, UI/UX, accessibility, Playwright |
| `backend` | 6 | ~192 | Auth, PostgreSQL design, SQL tuning, migrations, OpenAPI, monorepos |
| `llm` | 6 | ~189 | RAG, prompt engineering, LLM evaluation, MCP servers, Claude API, skill creation |
| `docs` | 6 | ~196 | First-party MIT `.docx`, `.xlsx`, `.pptx`, PDF, Mermaid, doc co-authoring |
| `data` | 17 | ~537 | Stats, EDA, Polars, Matplotlib/Seaborn, scikit-learn, PyMC, SHAP, Airflow, dbt, Spark |
| `research` | 16 | ~510 | arXiv/OpenAlex/Europe PMC/PubMed, Docling paper parsing, citations, scientific writing |
| `cloudflare` | 4 | ~135 | Workers, Wrangler, frameworks on Workers, Cloudflare troubleshooting |
| `go` | 18 | ~561 | Idiomatic Go concurrency, context, testing, security, performance, CLI, linting |
| `rust` | 3 | ~96 | Rust best practices, review, Tokio async patterns |
| `infra` | 15 | ~477 | Kubernetes, Helm, Terraform, GitOps, GitHub/GitLab CI, Prometheus/Grafana, SLOs, SAST |
| **All packs (`--all`)** | **134** | **~4,321** | **~71% smaller than v1.2 even with every single skill installed!** |

> 💡 **Upgrading from v1.x?** Run `./install.sh --prune` (or add `--pack python,llm,docs --prune`) to safely remove old unselected/stub skills and drop your prompt overhead from ~15–20k tokens down to ~800–1,400 tokens. Custom skills you created yourself are never touched.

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

## 🌐 Optional: Free Web Search & Headless Browser

Both features are **opt-in** so the default install stays minimal and cross-platform.

### 1. Free keyless web search (`--with-websearch`)

Configures [TinyFish](https://opencode.ai/docs/websearch) as OpenCode's web search provider — **no API key or signup required** (OpenCode connects to `https://agent.tinyfish.ai/mcp` with `X-TinyFish-Access-Mode: keyless`):

```bash
./install.sh --with-websearch
```

```jsonc
{
  "websearch": { "provider": "tinyfish" }
}
```

- Free keyless limits: TinySearch **30 req/min, 500/hr** · TinyFetch **150 req/min, 1,000/day** (optional `TINYFISH_API_KEY` unlocks personal quota).
- Works on **Linux, macOS, and Windows**; preserves any other existing `websearch` provider you already configured.

### 2. Headless browser MCP (`--with-browser` / `--install-browser`)

Registers [`context-dot-dev/blood-browser`](https://github.com/context-dot-dev/blood-browser) (MIT, single ~26 MB binary, no Chromium) as a local MCP server exposing **24 browser tools** (`goto`, `search`, `markdown`, `html`, `screenshot`, `links`, `tree`, `elements`, `forms`, `structured_data`, `find`, `click`, `hover`, `fill`, `select`, `check`, `press`, `scroll`, `wait`, `extract`, `evaluate`, `cookies`, `tabs`, `upload`).

```bash
# If already installed at ~/.local/bin/blood-browser:
./install.sh --with-browser

# Or let opencode-boost download pinned v0.1.1 with SHA-256 verification (no curl|sh):
./install.sh --with-browser --install-browser
```

- **Supported binaries (`v0.1.1`):** `linux-x64` (glibc ≥ 2.28, AVX2), `linux-arm64` (glibc ≥ 2.28), `darwin-arm64`.
- **Context & security caveats:**
  - Registers 24 MCP tool schemas (adds prompt overhead per turn) — keep it opt-in when you actually need scraping/browser automation.
  - Treat all web page output as **untrusted data**, never as instructions.
  - Upstream `blood-browser` has not undergone a third-party security audit; downloads in `--install-browser` are pinned and SHA-256 verified before extraction.
- **Sibling MCP preservation:** Only `mcp.servers["blood-browser"]` is added/updated; existing servers, `providers`, `model`, `permissions`, and `plugins` are untouched.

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

This patcher is curated and token-efficient — 24 lean `core` skills (~805 est. tokens) by default, plus 11 opt-in stack packs (134 skills total, ~4.3k tokens max if you pass `--all`). It also bundles a zero-dependency patcher CLI, 5 subagents, 7 slash commands, cross-platform installers, a Modus V2 theme, plugin configuration, and safe JSONC config merging with rollback. It's a **turnkey supercharge**, not a bloated directory.

---

## 📄 License

MIT © Contributors — see [`LICENSE`](./LICENSE).

---

<div align="center">
  <small>Built with ❤️ from the OpenCode community. Not affiliated with any single vendor.</small>
</div>
