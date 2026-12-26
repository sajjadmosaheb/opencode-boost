# Curation — Skill Provenance & Rationale

Every skill in this patcher is carefully selected to deliver the **best general-purpose coding experience** for OpenCode. Skills are drawn from six high-quality open-source collections, plus a core set of universal utilities kept from the original OpenCode ecosystem.

---

## Final Catalog: 134 Skills Across 12 Token-Smart Packs (`v2.0.0`)

In `v2.0.0`, **40 duplicate boilerplate persona stubs** (`jshsakura/awesome-opencode-skills`) were removed, all remaining `SKILL.md` descriptions were tightened to **≤ 130 chars** (~95% lower default prompt overhead: **~805 est. tokens** for `core`, **~4,321 est. tokens** for `--all`), and every skill was assigned to an explicit pack in [`assets/skills-manifest.json`](./assets/skills-manifest.json).

| Source | Count | License | Category |
|--------|-------|---------|----------|
| First-party `opencode-boost` skills | 5 | MIT | Office (`.docx`/`.xlsx`/`.pptx`), PDF, academic paper decomposition |
| Core (kept from ecosystem) | 25 | MIT / Apache-2.0 | General utilities |
| addyosmani/agent-skills | 16 | MIT | Frontend, engineering, workflow |
| obra/superpowers | 3 | MIT | Thinking, debugging, git |
| samber/cc-skills-golang | 18 | MIT | Go development |
| morganlinton/BeautifulRust | 2 | MIT | Rust development |
| wshobson/agents | 40 | MIT | Full-stack, DevOps, data, infrastructure |
| K-Dense-AI/scientific-agent-skills | 25 | MIT / BSD | Statistics, data analysis, academic writing |
| **Total** | **134** | | |

---

## First-Party MIT Document & Paper Skills (5)

Written cleanly from scratch under MIT to replace proprietary Office skills and sidecar-coupled paper tools using portable open-source libraries (`python-docx`, `openpyxl`, `python-pptx`, `pypdf`/`pdfplumber`, `LibreOffice`, Microsoft `markitdown`, IBM `docling`):

| Skill | Purpose | License |
|-------|---------|---------|
| `office-docx` | Create, edit, extract, and visually verify Word documents (`.docx`) | MIT |
| `office-xlsx` | Build formula-driven spreadsheets (`.xlsx`/`.csv`) with LibreOffice recalc verification | MIT |
| `office-pptx` | Create, update, and visually verify 16:9 PowerPoint decks (`.pptx`) | MIT |
| `pdf-tools` | Read, extract tables, merge, split, OCR, and generate `.pdf` files | MIT |
| `paper-decomposition` | Acquire OA papers via public APIs and parse PDFs/supplements locally (`docling`, `markitdown`, `pdfplumber`) | MIT |

---

## Core Skills Kept (25)

These skills are universal and ecosystem-agnostic. They provide essential functionality that every developer needs regardless of stack.

| Skill | Purpose | Source |
|-------|---------|--------|
| verify | Layered verification ladder | OpenCode ecosystem |
| dependency-audit | Probe environment before dispatching | OpenCode ecosystem |
| accidental-data-loss-prevention | Safety net for destructive operations | OpenCode ecosystem |
| managing-python-dependencies | Python dependency best practices | OpenCode ecosystem |
| uv | Python package manager setup | OpenCode ecosystem |
| mcp-builder | MCP server creation guide | anthropics/skills (Apache-2.0) |
| skill-creator | Create/edit/optimize skills | anthropics/skills (Apache-2.0) |
| claude-api | Claude API reference | anthropics/skills (Apache-2.0) |
| credentials | API key safety verification | OpenCode ecosystem |
| doc-coauthoring | Structured documentation writing | anthropics/skills (Apache-2.0) |
| frontend-design | UI design guidance | anthropics/skills (Apache-2.0) |
| ui-ux-pro-max | UI/UX design intelligence | OpenCode ecosystem |
| ui-styling | Beautiful accessible UI components | OpenCode ecosystem |
| design-system | Token architecture and components | OpenCode ecosystem |
| web-artifacts-builder | Modern web artifact creation | anthropics/skills (Apache-2.0) |
| web-perf | Core Web Vitals optimization | OpenCode ecosystem |
| webapp-testing | Playwright-based browser testing | anthropics/skills (Apache-2.0) |
| cloudflare | Cloudflare product discovery | Cloudflare skills |
| wrangler | Wrangler CLI for Workers | Cloudflare skills |
| workers-best-practices | Cloudflare Workers production practices | Cloudflare skills |
| frameworks-on-cloudflare | Web framework deployment on Workers | Cloudflare skills |
| literature-search-arxiv | arXiv paper search | Open-source literature tools |
| literature-search-europepmc | Europe PMC paper search | Open-source literature tools |
| literature-search-openalex | OpenAlex scholarly database | Open-source literature tools |
| pubmed-database | PubMed literature search | Open-source literature tools |

---

## Added Skills (144)

### addyosmani/agent-skills — 16 skills

Senior engineering workflow skills from Addy Osmani's collection. Focus on professional software engineering practices.

| Skill | When to Use |
|-------|-------------|
| frontend-ui-engineering | Building production UI components with accessibility and performance |
| api-and-interface-design | Designing REST/GraphQL APIs and type interfaces |
| code-review-and-quality | Reviewing code for correctness, consistency, and quality |
| test-driven-development | Writing tests before implementation in TDD style |
| planning-and-task-breakdown | Breaking down work into incremental, testable tasks |
| spec-driven-development | Writing specs before implementation |
| incremental-implementation | Implementing changes in small, safe increments |
| security-and-hardening | Auditing and fixing security vulnerabilities |
| performance-optimization | Profiling and optimizing application performance |
| ci-cd-and-automation | Setting up CI/CD pipelines and automation |
| observability-and-instrumentation | Adding logging, metrics, and tracing |
| documentation-and-adrs | Writing effective documentation and ADRs |
| git-workflow-and-versioning | Git branching strategies and version management |
| code-simplification | Reducing complexity without changing behavior |
| accessibility-engineering | Building WCAG-compliant accessible interfaces |
| shipping-and-launch | Production release and launch procedures |

### obra/superpowers — 3 skills

Meta-cognitive and workflow superpowers.

| Skill | When to Use |
|-------|-------------|
| brainstorming | When you need to generate and explore ideas |
| systematic-debugging | When stuck on a bug — follow a structured debugging process |
| using-git-worktrees | When using Git worktrees for parallel development |

### samber/cc-skills-golang — 18 skills

Comprehensive Go development skills from samber's collection. Covers the full Go development lifecycle.

| Skill | When to Use |
|-------|-------------|
| golang-code-style | Follow Go code style conventions |
| golang-concurrency | Write correct concurrent Go code |
| golang-context | Use context.Context properly |
| golang-error-handling | Handle errors idiomatically in Go |
| golang-testing | Write effective Go tests |
| golang-structs-interfaces | Design Go structs and interfaces |
| golang-modernize | Modernize legacy Go code |
| golang-project-layout | Structure Go projects |
| golang-performance | Optimize Go program performance |
| golang-observability | Add observability to Go services |
| golang-security | Write secure Go code |
| golang-database | Use databases from Go |
| golang-cli | Build CLI applications in Go |
| golang-lint | Configure and run Go linters |
| golang-troubleshooting | Debug Go runtime issues |
| golang-design-patterns | Apply Go design patterns |
| golang-dependency-management | Manage Go module dependencies |
| golang-safety | Write memory-safe Go code |

### morganlinton/BeautifulRust — 2 skills

Production Rust development practices.

| Skill | When to Use |
|-------|-------------|
| rust-best-practices | Follow Rust best practices for production code |
| rust-review | Review Rust code for safety, performance, and idiomatic style |

### wshobson/agents — 40 skills

Comprehensive full-stack, DevOps, and data engineering skills. The largest single addition.

| Skill | Category |
|-------|----------|
| architecture-patterns | Software architecture |
| postgresql-table-design | Database design |
| sql-optimization-patterns | Query optimization |
| error-handling-patterns | Error handling |
| auth-implementation-patterns | Authentication |
| monorepo-management | Repository management |
| react-state-management | Frontend state |
| nextjs-app-router-patterns | Next.js patterns |
| tailwind-design-system | CSS framework |
| typescript-advanced-types | TypeScript |
| nodejs-backend-patterns | Node.js backend |
| async-python-patterns | Python async |
| python-testing-patterns | Python testing |
| python-packaging | Python packaging |
| rust-async-patterns | Rust async |
| deployment-pipeline-design | CI/CD design |
| github-actions-templates | GitHub Actions |
| gitlab-ci-patterns | GitLab CI |
| secrets-management | Secrets management |
| gitops-workflow | GitOps practices |
| helm-chart-scaffolding | Kubernetes Helm |
| k8s-manifest-generator | Kubernetes manifests |
| k8s-security-policies | Kubernetes security |
| terraform-module-library | Infrastructure as Code |
| distributed-tracing | Observability |
| grafana-dashboards | Monitoring |
| prometheus-configuration | Metrics |
| slo-implementation | Service levels |
| bash-defensive-patterns | Shell scripting |
| shellcheck-configuration | Shell linting |
| openapi-spec-generation | API specifications |
| airflow-dag-patterns | Workflow orchestration |
| dbt-transformation-patterns | Data transformation |
| data-quality-frameworks | Data quality |
| spark-optimization | Big data |
| rag-implementation | AI/LLM |
| prompt-engineering-patterns | AI/LLM |
| llm-evaluation | AI/LLM |
| sast-configuration | Security |
| database-migration | Database |

### K-Dense-AI/scientific-agent-skills — 25 skills

Statistics, data analysis, and academic writing skills. Essential for data-driven development and research.

| Skill | When to Use |
|-------|-------------|
| statistical-analysis | Performing statistical tests and analysis |
| statistical-power | Calculating and interpreting statistical power |
| exploratory-data-analysis | Initial data exploration and visualization |
| polars | Fast DataFrame operations with Polars |
| matplotlib | Static publication-quality visualizations |
| seaborn | Statistical data visualization |
| scikit-learn | Machine learning with scikit-learn |
| statsmodels | Statistical modeling and inference |
| pymc | Bayesian statistical modeling |
| dask | Parallel computing with Dask |
| sympy | Symbolic mathematics |
| scientific-visualization | Advanced scientific plotting |
| shap | ML model interpretation |
| scientific-writing | Academic paper composition |
| citation-management | Bibliography and reference management |
| literature-review | Systematic literature review |
| peer-review | Academic peer review process |
| latex-posters | Academic poster creation |
| venue-templates | Conference/journal formatting |
| experimental-design | Scientific experimental design |
| hypothesis-generation | Generating testable hypotheses |
| scientific-schematics | Creating scientific diagrams |
| markdown-mermaid-writing | Technical documentation with diagrams |
| research-grants | Grant proposal writing |
| scientific-critical-thinking | Research methodology evaluation |

---

## Removed Skills (109)

The following domain-vertical or redundant skills were removed to focus on general-purpose coding:

- **GCP / BigQuery / Dataform** (17 skills) — cloud-provider specific; users should install these as needed
- **Bio / Chem / Genomics** (46 skills) — domain-specific; excellent but not general-purpose
- **Cloudflare extras** (19 skills) — kept only 5 core; removed 19 specialized/extras
- **Google Workspace** (5 skills) — requires separate OAuth setup
- **Android** (2 skills) — platform-specific
- **Design / marketing extras** (11 skills) — overlaps with kept frontend/design skills
- **Duplicate namespaced copies** (6 skills) — redundant namespace variants
- **Antigravity-coupled** (3 skills) — require unavailable sidecar infrastructure

---

## Plugin Evaluation

| Plugin | Verdict | Reason |
|--------|---------|--------|
| opencode-pty/v2 | **Bundled** | MIT, background dev servers, V2-compatible |
| agent-notifications | Documented | Optional — desktop alerts |
| memory (honcho, codemem, etc.) | Documented | Many options; user chooses |
| command-inject | Documented | Auto-discovers project commands |
| skills-collection (FrancoStino) | Documented | 2400+ auto-synced skills add-on |
| FlowDeck | Documented | Heavy multi-agent orchestration |
| cache-stats | Documented | Cache visibility |

---

## License Compliance

All bundled skills are permissively licensed (MIT, Apache-2.0, or BSD) from their upstream open-source collections. Proprietary or platform-locked skills (e.g., Anthropic proprietary Office skills and sidecar-coupled skills) are intentionally excluded.

| Source | License | Upstream URL |
|--------|---------|-------------|
| anthropics/skills (Apache-2.0 subset) | Apache-2.0 | https://github.com/anthropics/skills |
| addyosmani/agent-skills | MIT | https://github.com/addyosmani/agent-skills |
| obra/superpowers | MIT | https://github.com/obra/superpowers |
| samber/cc-skills-golang | MIT | https://github.com/samber/cc-skills-golang |
| morganlinton/BeautifulRust | MIT | https://github.com/morganlinton/BeautifulRust |
| wshobson/agents | MIT | https://github.com/wshobson/agents |
| K-Dense-AI/scientific-agent-skills | MIT / BSD | https://github.com/K-Dense-AI/scientific-agent-skills |
| jshsakura/awesome-opencode-skills | MIT | https://github.com/jshsakura/awesome-opencode-skills |
