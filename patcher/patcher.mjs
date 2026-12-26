#!/usr/bin/env node
/**
 * opencode-boost
 *
 * Supercharge OpenCode with curated skills, plugins, themes, and best-practice configs.
 *
 * Usage:
 *   node patcher/patcher.mjs [options]
 *   ./install.sh [options]
 *
 * Options:
 *   --help            Show help
 *   --dry-run         Simulate without making changes
 *   --yes             Skip confirmation prompts
 *   --config-dir      Specify custom config directory
 *   --pack <list>     Install core + comma-separated optional packs (alias: --packs)
 *   --only-pack <ls>  Install only the listed packs (skip implicit core)
 *   --all             Install all bundled skill packs
 *   --list-packs      List available skill packs and estimated token costs
 *   --prune           Remove opencode-boost & legacy stub skills not in selected packs
 *   --with-websearch  Enable free keyless TinyFish websearch in opencode.jsonc
 *   --with-browser    Register blood-browser MCP server (Linux x64/arm64, macOS arm64)
 *   --install-browser Download pinned blood-browser v0.1.1 (SHA-256 verified) & register MCP
 *   --browser-bin <p> Custom path for blood-browser binary (default: ~/.local/bin/blood-browser)
 *   --no-theme        Skip theme installation
 *   --no-plugins      Skip plugin configuration
 *   --rollback [ts]   Restore from a backup (default: latest)
 *   --status          Show current patcher status
 *   --version         Show version
 */

// ---- Patcher metadata ----
const VERSION = "2.1.0";
const PATCHER_NAME = "opencode-boost";

// ---- Imports ----
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { detectPlatform } from "./lib/platform.mjs";
import { parseJsonc } from "./lib/jsonc.mjs";
import { mergeConfigAdditions, setCliTheme, addPlugin, setWebsearchProvider, setMcpServer } from "./lib/merge.mjs";
import { createBackup, latestBackup, resolveBackupDir, restoreBackup, listSkills, installSkill, removeSkill, writeFile, copyDir } from "./lib/fsops.mjs";
import { BLOOD_BROWSER_VERSION, BLOOD_BROWSER_REPO, defaultBloodBrowserPath, getBloodBrowserAsset, buildBloodBrowserMcpEntry, installBloodBrowserBinary } from "./lib/browser.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = join(__dirname, "..", "assets");
const MANIFEST_PATH = join(ASSETS_DIR, "skills-manifest.json");
const INSTALLED_LEDGER_REL = ".opencode-boost/installed-skills.json";

// ---- Help ----
function showHelp() {
  console.log(`${PATCHER_NAME} v${VERSION}`);
  console.log("");
  console.log("Supercharge OpenCode with lean, curated skills, subagents, plugins, themes, and safe configs.");
  console.log("");
  console.log("Usage:");
  console.log("  node patcher/patcher.mjs [options]");
  console.log("  ./install.sh [options]");
  console.log("");
  console.log("Options:");
  console.log("  --help               Show this help");
  console.log("  --dry-run            Simulate without making changes");
  console.log("  --yes                Skip confirmation prompts");
  console.log("  --config-dir <dir>   Specify custom config directory");
  console.log("  --pack <a,b>         Install core + extra packs (e.g. --pack python,llm,docs)");
  console.log("  --only-pack <a,b>    Install only the specified packs (no implicit core)");
  console.log("  --all                Install all bundled skill packs (~4.3k est. tokens)");
  console.log("  --list-packs         Show available skill packs and token estimates");
  console.log("  --prune              Remove managed/legacy boost skills not in selected packs");
  console.log("  --with-websearch     Enable free keyless TinyFish web search");
  console.log("  --with-browser       Register blood-browser MCP server (requires installed binary)");
  console.log("  --install-browser    Download blood-browser v0.1.1 (SHA-256 verified) + register MCP");
  console.log("  --browser-bin <path> Custom path for blood-browser binary");
  console.log("  --no-theme           Skip theme installation");
  console.log("  --no-plugins         Skip plugin configuration");
  console.log("  --rollback [ts]      Restore from a backup (default: latest)");
  console.log("  --status             Show current patcher status & token footprint");
  console.log("  --version            Show version");
  console.log("");
  console.log("Environment:");
  console.log("  OPENCODE_CONFIG_DIR  Alternative to --config-dir");
  console.log("  SKIP_BACKUP=1        Skip backup step");
}

// ---- Log helpers ----
const log = {
  info(msg) { console.log(`  ℹ️  ${msg}`); },
  ok(msg)   { console.log(`  ✅ ${msg}`); },
  warn(msg) { console.log(`  ⚠️  ${msg}`); },
  err(msg)  { console.error(`  ❌ ${msg}`); },
  step(msg) { console.log(`\n  📦 ${msg}`); },
  title(msg) { console.log(`\n━━━ ${msg} ━━━`); },
};

// ---- Main ----
async function main() {
  const args = process.argv.slice(2);

  // Parse flags
  const flags = {
    help: args.includes("--help"),
    dryRun: args.includes("--dry-run"),
    yes: args.includes("--yes"),
    noTheme: args.includes("--no-theme"),
    noPlugins: args.includes("--no-plugins"),
    status: args.includes("--status"),
    version: args.includes("--version"),
    all: args.includes("--all"),
    listPacks: args.includes("--list-packs"),
    prune: args.includes("--prune"),
    withWebsearch: args.includes("--with-websearch"),
    installBrowser: args.includes("--install-browser"),
    withBrowser: args.includes("--with-browser") || args.includes("--install-browser"),
    browserBin: null,
    packs: null,
    onlyPacks: null,
    rollback: false,
    rollbackTs: null,
    configDir: null,
  };

  // Browser binary override
  const bbIdx = args.indexOf("--browser-bin");
  if (bbIdx >= 0 && args[bbIdx + 1] && !args[bbIdx + 1].startsWith("-")) {
    flags.browserBin = resolve(args[bbIdx + 1]);
  }

  // Pack flags
  const packFlagIdx = args.indexOf("--pack") >= 0 ? args.indexOf("--pack") : args.indexOf("--packs");
  if (packFlagIdx >= 0 && args[packFlagIdx + 1] && !args[packFlagIdx + 1].startsWith("-")) {
    flags.packs = args[packFlagIdx + 1].split(",").map(s => s.trim()).filter(Boolean);
  }
  const onlyPackIdx = args.indexOf("--only-pack");
  if (onlyPackIdx >= 0 && args[onlyPackIdx + 1] && !args[onlyPackIdx + 1].startsWith("-")) {
    flags.onlyPacks = args[onlyPackIdx + 1].split(",").map(s => s.trim()).filter(Boolean);
  }

  // Rollback flag
  const rbIdx = args.indexOf("--rollback");
  if (rbIdx >= 0) {
    flags.rollback = true;
    const nextArg = args[rbIdx + 1];
    flags.rollbackTs = nextArg && !nextArg.startsWith("-") ? nextArg : null;
  }

  // Config dir flag
  const cdIdx = args.indexOf("--config-dir");
  if (cdIdx >= 0 && args[cdIdx + 1] && !args[cdIdx + 1].startsWith("-")) {
    flags.configDir = args[cdIdx + 1];
  } else if (process.env.OPENCODE_CONFIG_DIR) {
    flags.configDir = process.env.OPENCODE_CONFIG_DIR;
  }

  // Quick actions
  if (flags.help)      { showHelp(); return; }
  if (flags.version)   { console.log(VERSION); return; }
  if (flags.listPacks) { showPacks(); return; }

  // Detect platform
  const plat = detectPlatform({ configDir: flags.configDir });
  console.log(`\n  ${PATCHER_NAME} v${VERSION} — ${plat.os}`);
  console.log(`  Config: ${plat.configDir}`);

  // Status mode
  if (flags.status) {
    showStatus(plat);
    return;
  }

  // Rollback mode
  if (flags.rollback) {
    performRollback(plat, flags.rollbackTs);
    return;
  }

  // Full patcher mode
  log.title("Starting patcher");

  // Dry-run notice
  if (flags.dryRun) {
    log.warn("DRY-RUN MODE — no changes will be made");
  }

  // Confirm unless --yes
  if (!flags.yes && !flags.dryRun) {
    console.log(`\n  This will modify configuration in: ${plat.configDir}`);
    console.log(`  A backup will be saved before changes.`);
    if (process.stdin.isTTY) {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      try {
        const answer = (await rl.question("  Continue? [Y/n] ")).trim().toLowerCase();
        if (answer === "n" || answer === "no") {
          log.warn("Aborted by user.");
          return;
        }
      } finally {
        rl.close();
      }
    } else {
      log.info("Non-interactive session detected — pass --yes to suppress this notice.");
    }
  }

  // Step 0: Validate assets
  log.step("Validating assets...");
  const assetsOk = validateAssets();
  if (!assetsOk) {
    log.err("Asset validation failed. Aborting.");
    process.exit(1);
  }
  log.ok("Assets validated");

  // Step 1: Backup
  if (process.env.SKIP_BACKUP !== "1" && !flags.dryRun) {
    log.step("Creating backup...");
    const backupDirs = [
      join(plat.configDir, "agents"),
      join(plat.configDir, "commands"),
      join(plat.configDir, "knowledge"),
    ];
    try {
      const { backupDir } = createBackup(plat.configDir, backupDirs);
      log.ok(`Backup saved to: ${backupDir}`);
    } catch (err) {
      log.warn(`Backup failed: ${err.message}. Continuing without backup.`);
    }
  } else {
    log.info("Backup skipped");
  }

  // Step 2: Install config additions
  log.step("Merging config additions...");
  const configAdditions = loadConfigAdditions();
  if (configAdditions) {
    const additionsToMerge = flags.noPlugins
      ? Object.fromEntries(Object.entries(configAdditions).filter(([k]) => k !== "plugins"))
      : configAdditions;
    if (!flags.dryRun) {
      const changed = mergeConfigAdditions(join(plat.configDir, "opencode.jsonc"), additionsToMerge);
      if (changed) log.ok("Config additions merged into opencode.jsonc");
      else log.info("Config already up-to-date");
    } else {
      log.info("Would merge config additions into opencode.jsonc");
    }
  } else {
    log.warn("Could not load config additions");
  }

  // Step 3: Install theme
  if (!flags.noTheme) {
    log.step("Installing Modus theme...");
    const themeSrc = join(ASSETS_DIR, "themes", "modus.json");
    if (existsSync(themeSrc)) {
      const themeDst = join(plat.configDir, "themes", "modus.json");
      if (!flags.dryRun) {
        writeFile(themeDst, readFileSync(themeSrc, "utf-8"));
        setCliTheme(join(plat.configDir, "cli.json"), "modus", "dark");
        log.ok("Modus theme installed for TUI");
      } else {
        log.info("Would install Modus theme");
      }
    } else {
      log.warn("Theme file not found at assets/themes/modus.json");
    }
  }

  // Step 4: Install plugins
  if (!flags.noPlugins) {
    log.step("Configuring plugins...");
    const opencodeJsonc = join(plat.configDir, "opencode.jsonc");
    if (!flags.dryRun) {
      const added = addPlugin(opencodeJsonc, {
        package: "opencode-pty/v2",
        options: { autostart: false }
      });
      if (added) log.ok("Plugin opencode-pty/v2 added");
      else log.info("Plugin opencode-pty/v2 already configured");
    } else {
      log.info("Would add plugin opencode-pty/v2");
    }
  }

  // Step 5: Install skills (token-smart pack selection)
  log.step("Installing skills...");
  const bundledSkillsDir = join(ASSETS_DIR, "skills");
  if (existsSync(bundledSkillsDir)) {
    const manifest = loadSkillsManifest();
    const { selectedPacks, skillNames } = resolveSelectedSkills(manifest, bundledSkillsDir, flags);
    const configSkillsDir = join(plat.configDir, "skills");
    const estSelectedTokens = estimateSkillsTokens(bundledSkillsDir, skillNames);
    let installedCount = 0;

    log.info(`Packs: ${selectedPacks.join(", ")} (${skillNames.length} skills, ~${estSelectedTokens} est. prompt tokens)`);

    for (const name of skillNames) {
      if (!flags.dryRun) {
        installSkill(join(bundledSkillsDir, name), configSkillsDir, name);
        installedCount++;
      }
    }

    // Optionally prune previously managed / legacy stub skills not in selected set
    let prunedCount = 0;
    if (flags.prune) {
      const keepSet = new Set(skillNames);
      const managedSet = buildManagedSkillSet(manifest, plat.configDir);
      const existing = listSkills(configSkillsDir);
      for (const name of existing) {
        if (!keepSet.has(name) && managedSet.has(name)) {
          if (!flags.dryRun) removeSkill(configSkillsDir, name);
          prunedCount++;
        }
      }
      if (flags.dryRun) log.info(`Would prune ${prunedCount} unselected boost/legacy skills`);
      else if (prunedCount > 0) log.ok(`Pruned ${prunedCount} unselected boost/legacy skills`);
      else log.info("No unselected boost/legacy skills to prune");
    }

    if (flags.dryRun) {
      log.info(`Would install ${skillNames.length} skills`);
    } else {
      writeFile(join(plat.configDir, INSTALLED_LEDGER_REL), JSON.stringify({
        version: VERSION,
        packs: selectedPacks,
        skills: skillNames,
      }, null, 2) + "\n");
      log.ok(`${installedCount} skills installed`);
    }

    // Report total & token estimate
    const totalSkills = listSkills(configSkillsDir);
    const estTotalTokens = estimateSkillsTokens(configSkillsDir, totalSkills);
    log.info(`Total skills now: ${totalSkills.length} (~${estTotalTokens} est. prompt tokens)`);
    if (estTotalTokens > 3000 && !flags.all && !flags.prune) {
      log.warn("High skill token footprint detected (likely older v1.x install). Re-run with --prune to trim.");
    }
  } else {
    log.warn("No bundled skills found in assets/skills/");
  }

  // Step 6: Install AGENTS.md
  log.step("Installing AGENTS.md...");
  const agentsSrc = join(ASSETS_DIR, "AGENTS.md");
  if (existsSync(agentsSrc)) {
    const agentsDst = join(plat.configDir, "AGENTS.md");
    if (!flags.dryRun) {
      writeFile(agentsDst, readFileSync(agentsSrc, "utf-8"));
      log.ok("AGENTS.md installed");
    } else {
      log.info("Would install AGENTS.md");
    }
  }

  // Step 7: Install subagents
  log.step("Installing subagents...");
  const subagentsSrc = join(ASSETS_DIR, "agents");
  if (existsSync(subagentsSrc)) {
    const agentFiles = readdirSync(subagentsSrc).filter(f => f.endsWith(".md"));
    const subagentsDst = join(plat.configDir, "agents");
    if (!flags.dryRun) {
      copyDir(subagentsSrc, subagentsDst);
      log.ok(`${agentFiles.length} subagents installed`);
    } else {
      log.info(`Would install ${agentFiles.length} subagents`);
    }
  }

  // Step 8: Install slash commands
  log.step("Installing slash commands...");
  const commandsSrc = join(ASSETS_DIR, "commands");
  if (existsSync(commandsSrc)) {
    const commandFiles = readdirSync(commandsSrc).filter(f => f.endsWith(".md"));
    const commandsDst = join(plat.configDir, "commands");
    if (!flags.dryRun) {
      copyDir(commandsSrc, commandsDst);
      log.ok(`${commandFiles.length} slash commands installed`);
    } else {
      log.info(`Would install ${commandFiles.length} slash commands`);
    }
  }

  // Step 9: Install knowledge
  log.step("Installing knowledge base...");
  const knowledgeSrc = join(ASSETS_DIR, "knowledge");
  if (existsSync(knowledgeSrc)) {
    const knowledgeDst = join(plat.configDir, "knowledge");
    if (!flags.dryRun) {
      copyDir(knowledgeSrc, knowledgeDst);
      log.ok("Knowledge base installed");
    } else {
      log.info("Would install knowledge base");
    }
  }

  // Step 10 (optional): Keyless TinyFish web search
  if (flags.withWebsearch) {
    log.step("Configuring keyless TinyFish web search...");
    const configPath = join(plat.configDir, "opencode.jsonc");
    if (flags.dryRun) {
      log.info('Would set "websearch": { "provider": "tinyfish" } (keyless, no API key needed)');
    } else {
      const res = setWebsearchProvider(configPath, "tinyfish");
      if (res.status === "added" || res.status === "updated") {
        log.ok('Web search configured: provider="tinyfish" (keyless mode)');
      } else if (res.status === "unchanged") {
        log.info('Web search already set to "tinyfish"');
      } else {
        log.warn(`Existing websearch provider "${res.current}" preserved`);
      }
    }
  }

  // Step 11 (optional): blood-browser headless MCP server
  if (flags.withBrowser) {
    log.step("Configuring blood-browser headless MCP server...");
    const binPath = flags.browserBin || defaultBloodBrowserPath();
    const asset = getBloodBrowserAsset();
    const configPath = join(plat.configDir, "opencode.jsonc");

    if (!existsSync(binPath) && flags.installBrowser) {
      if (!asset) {
        log.warn(`blood-browser is not published for ${process.platform}-${process.arch}; skipping.`);
      } else if (flags.dryRun) {
        log.info(`Would download blood-browser v${BLOOD_BROWSER_VERSION} (${asset.file}, SHA-256 verified) to ${binPath}`);
      } else {
        try {
          const info = await installBloodBrowserBinary(binPath);
          log.ok(`Installed blood-browser v${info.version} to ${info.path} (SHA-256 verified)`);
        } catch (err) {
          log.warn(`Failed to install blood-browser: ${err.message}`);
        }
      }
    }

    if (existsSync(binPath) || (flags.dryRun && flags.installBrowser && asset)) {
      const entry = buildBloodBrowserMcpEntry(binPath);
      if (flags.dryRun) {
        log.info(`Would register mcp.servers["blood-browser"] = ${JSON.stringify(entry)}`);
      } else {
        const res = setMcpServer(configPath, "blood-browser", entry);
        if (res.status === "added") log.ok(`Registered blood-browser MCP (${entry.command[0]})`);
        else if (res.status === "updated") log.ok(`Updated blood-browser MCP (${entry.command[0]})`);
        else log.info(`blood-browser MCP already registered (${entry.command[0]})`);
      }
      log.warn("Note: blood-browser adds ~24 MCP tool schemas to context, is unaudited upstream, and page content is untrusted data.");
    } else if (!flags.installBrowser) {
      log.warn(`blood-browser binary not found at ${binPath}.`);
      if (asset) {
        log.info(`Re-run with --with-browser --install-browser (SHA-256 verified), or install from ${BLOOD_BROWSER_REPO}`);
      } else {
        log.info(`Unsupported platform (${process.platform}-${process.arch}); see ${BLOOD_BROWSER_REPO} for options.`);
      }
    }
  }

  // Summary
  log.title("Summary");
  if (flags.dryRun) {
    log.ok("Dry-run complete — no changes made");
  } else {
    log.ok("Patcher finished successfully");
    log.info(`Configuration: ${plat.configDir}`);
    log.info(`Run 'opencode service restart' to reload`);

    if (existsSync(plat.dataHints.desktopDb || "")) {
      log.info(`Desktop app detected — select "Modus" in Settings → Appearance`);
    }
  }
}

/**
 * Validate that required assets exist.
 */
function validateAssets() {
  const required = [
    join(ASSETS_DIR, "AGENTS.md"),
  ];
  for (const f of required) {
    if (!existsSync(f)) {
      log.err(`Missing required asset: ${f}`);
      return false;
    }
  }
  return true;
}

/**
 * Load config additions from JSONC file.
 */
function loadConfigAdditions() {
  const path = join(ASSETS_DIR, "config", "opencode-additions.jsonc");
  if (existsSync(path)) {
    try {
      return parseJsonc(readFileSync(path, "utf-8"));
    } catch (err) {
      log.err(`Failed to parse config additions: ${err.message}`);
      return null;
    }
  }
  return null;
}

/**
 * Load pack manifest from assets/skills-manifest.json.
 */
function loadSkillsManifest() {
  if (!existsSync(MANIFEST_PATH)) return null;
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));
}

/**
 * Resolve which packs and skill directories should be installed.
 */
function resolveSelectedSkills(manifest, bundledSkillsDir, flags) {
  const allOnDisk = readdirSync(bundledSkillsDir).filter(d => {
    const full = join(bundledSkillsDir, d);
    return statSync(full).isDirectory() && existsSync(join(full, "SKILL.md"));
  }).sort();

  if (!manifest || !manifest.packs) {
    return { selectedPacks: ["all"], skillNames: allOnDisk };
  }

  const packs = manifest.packs;
  const validPackNames = Object.keys(packs);
  let selectedPacks;

  if (flags.all) {
    selectedPacks = validPackNames;
  } else if (flags.onlyPacks && flags.onlyPacks.length > 0) {
    selectedPacks = [...new Set(flags.onlyPacks)];
  } else if (flags.packs && flags.packs.length > 0) {
    if (flags.packs.includes("all")) {
      selectedPacks = validPackNames;
    } else {
      const def = manifest.defaultPack || "core";
      selectedPacks = [...new Set([def, ...flags.packs])];
    }
  } else {
    selectedPacks = [manifest.defaultPack || "core"];
  }

  const unknown = selectedPacks.filter(p => !(p in packs));
  if (unknown.length > 0) {
    throw new Error(`Unknown skill pack(s): ${unknown.join(", ")}. Available: ${validPackNames.join(", ")}`);
  }

  const seen = new Set();
  const skillNames = [];
  for (const packName of selectedPacks) {
    for (const s of packs[packName].skills || []) {
      if (!seen.has(s) && existsSync(join(bundledSkillsDir, s, "SKILL.md"))) {
        seen.add(s);
        skillNames.push(s);
      }
    }
  }
  return { selectedPacks, skillNames };
}

/**
 * Collect all skills known to be managed by opencode-boost (current manifest + legacy stubs + ledger).
 */
function buildManagedSkillSet(manifest, configDir) {
  const managed = new Set();
  if (manifest && manifest.packs) {
    for (const info of Object.values(manifest.packs)) {
      for (const s of info.skills || []) managed.add(s);
    }
  }
  if (manifest && Array.isArray(manifest.legacyStubs)) {
    for (const s of manifest.legacyStubs) managed.add(s);
  }
  const ledgerPath = join(configDir, INSTALLED_LEDGER_REL);
  if (existsSync(ledgerPath)) {
    try {
      const ledger = JSON.parse(readFileSync(ledgerPath, "utf-8"));
      for (const s of ledger.skills || []) managed.add(s);
    } catch {}
  }
  return managed;
}

/**
 * Estimate prompt token overhead of a list of skills (name + frontmatter description + wrapper).
 */
function estimateSkillsTokens(skillsDir, skillNames) {
  let chars = 0;
  for (const name of skillNames) {
    const file = join(skillsDir, name, "SKILL.md");
    if (!existsSync(file)) continue;
    const text = readFileSync(file, "utf-8");
    const fmMatch = text.match(/^---\s*\n([\s\S]*?)\n---/);
    let desc = "";
    if (fmMatch) {
      const fm = fmMatch[1];
      const multi = fm.match(/^description:\s*[|>][-+]?\s*\n((?:[ \t]+.*\n?)*)/m);
      if (multi) {
        desc = multi[1].split("\n").map(l => l.trim()).filter(Boolean).join(" ");
      } else {
        const single = fm.match(/^description:\s*(.+)$/m);
        if (single) desc = single[1].trim().replace(/^["']|["']$/g, "");
      }
    }
    chars += name.length + desc.length + 20;
  }
  return Math.round(chars / 4);
}

/**
 * Print available skill packs with skill counts and estimated prompt token overhead.
 */
function showPacks() {
  const manifest = loadSkillsManifest();
  const bundledSkillsDir = join(ASSETS_DIR, "skills");
  if (!manifest || !manifest.packs) {
    log.warn("No skills-manifest.json found.");
    return;
  }
  console.log(`\n${PATCHER_NAME} v${VERSION} — Skill Packs\n`);
  console.log(`  ${"Pack".padEnd(12)} ${"Skills".padStart(6)}  ${"~Tokens".padStart(7)}  Description`);
  console.log(`  ${"-".repeat(12)} ${"-".repeat(6)}  ${"-".repeat(7)}  ${"-".repeat(48)}`);
  let totalSkills = 0;
  let totalTokens = 0;
  for (const [name, info] of Object.entries(manifest.packs)) {
    const count = info.skills.length;
    const tok = estimateSkillsTokens(bundledSkillsDir, info.skills);
    totalSkills += count;
    totalTokens += tok;
    const label = info.default ? `${name}*` : name;
    console.log(`  ${label.padEnd(12)} ${String(count).padStart(6)}  ${String(tok).padStart(7)}  ${info.description}`);
  }
  console.log(`  ${"-".repeat(12)} ${"-".repeat(6)}  ${"-".repeat(7)}  ${"-".repeat(48)}`);
  console.log(`  ${"all".padEnd(12)} ${String(totalSkills).padStart(6)}  ${String(totalTokens).padStart(7)}  All packs combined`);
  console.log(`\n  * default pack (installed when no --pack / --all flag is given)`);
  console.log(`  Example: ./install.sh --pack python,llm,docs --prune\n`);
}

/**
 * Show current patcher status.
 */
function showStatus(plat) {
  const configDir = plat.configDir;
  const skillsDir = join(configDir, "skills");
  const skills = listSkills(skillsDir);
  const estTokens = estimateSkillsTokens(skillsDir, skills);
  const agentsDir = join(configDir, "agents");
  const commandsDir = join(configDir, "commands");
  const agentsCount = existsSync(agentsDir) ? readdirSync(agentsDir).filter(f => f.endsWith(".md")).length : 0;
  const commandsCount = existsSync(commandsDir) ? readdirSync(commandsDir).filter(f => f.endsWith(".md")).length : 0;
  const themeDir = join(configDir, "themes");
  const modusExists = existsSync(join(themeDir, "modus.json"));

  console.log(`\n  Config directory: ${configDir}`);
  console.log(`  Skills installed: ${skills.length} (~${estTokens} est. prompt tokens)`);
  if (estTokens > 3000) {
    console.log(`  ⚠️  High token footprint! Trim with: ./install.sh --prune (or add --pack python,web)`);
  }
  const ledgerPath = join(configDir, INSTALLED_LEDGER_REL);
  if (existsSync(ledgerPath)) {
    try {
      const ledger = JSON.parse(readFileSync(ledgerPath, "utf-8"));
      if (Array.isArray(ledger.packs)) {
        console.log(`  Active packs: ${ledger.packs.join(", ")}`);
      }
    } catch {}
  }
  console.log(`  Subagents installed: ${agentsCount}`);
  console.log(`  Slash commands installed: ${commandsCount}`);
  console.log(`  Modus theme: ${modusExists ? "✅" : "❌"}`);

  if (existsSync(themeDir)) {
    const themes = readdirSync(themeDir).filter(f => f.endsWith(".json"));
    console.log(`  Themes: ${themes.join(", ") || "none"}`);
  }

  // Check backup
  const lb = latestBackup(configDir);
  if (lb) {
    console.log(`  Latest backup: ${lb}`);
  }

  // Check plugins, websearch, and MCP servers in config
  const configPath = join(configDir, "opencode.jsonc");
  if (existsSync(configPath)) {
    try {
      const config = parseJsonc(readFileSync(configPath, "utf-8"));
      const plugins = config.plugins || [];
      console.log(`  Plugins configured: ${plugins.length > 0 ? plugins.map(p => typeof p === "string" ? p : p.package).join(", ") : "none"}`);
      const wsProvider = config.websearch && typeof config.websearch === "object" ? config.websearch.provider : null;
      console.log(`  Web search: ${wsProvider ? (wsProvider === "tinyfish" ? "tinyfish (keyless)" : wsProvider) : "default/unset"}`);
      const mcpServers = config.mcp && config.mcp.servers && typeof config.mcp.servers === "object"
        ? Object.keys(config.mcp.servers)
        : [];
      console.log(`  MCP servers: ${mcpServers.length > 0 ? mcpServers.join(", ") : "none"}`);
      if (mcpServers.includes("blood-browser")) {
        console.log(`  ℹ️  blood-browser adds ~24 MCP tool schemas to prompt context (page content is untrusted data).`);
      }
    } catch {}
  }

  console.log("");
}

/**
 * Perform rollback to a previous backup.
 */
function performRollback(plat, timestamp) {
  let backupDir;
  try {
    backupDir = timestamp
      ? resolveBackupDir(plat.configDir, timestamp)
      : latestBackup(plat.configDir);
  } catch (err) {
    log.err(err.message);
    process.exit(1);
  }

  if (!backupDir || !existsSync(backupDir)) {
    log.err("No backup found to restore from");
    process.exit(1);
  }

  try {
    const restored = restoreBackup(backupDir, plat.configDir);
    log.ok(`Restored from backup: ${backupDir}`);
    log.info(`Restored: ${restored.join(", ")}`);
    log.info("Run 'opencode service restart' to reload");
  } catch (err) {
    log.err(`Restore failed: ${err.message}`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error(`\n  ❌ Fatal error: ${err.message}`);
  process.exit(1);
});
