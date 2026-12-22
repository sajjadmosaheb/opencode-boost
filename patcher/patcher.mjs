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
 *   --no-theme        Skip theme installation
 *   --no-plugins      Skip plugin configuration
 *   --rollback [ts]   Restore from a backup (default: latest)
 *   --status          Show current patcher status
 *   --version         Show version
 */

// ---- Patcher metadata ----
const VERSION = "1.2.0";
const PATCHER_NAME = "opencode-boost";

// ---- Imports ----
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { detectPlatform } from "./lib/platform.mjs";
import { parseJsonc } from "./lib/jsonc.mjs";
import { mergeConfigAdditions, setCliTheme, addPlugin } from "./lib/merge.mjs";
import { createBackup, latestBackup, resolveBackupDir, restoreBackup, listSkills, installSkill, writeFile, copyDir } from "./lib/fsops.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = join(__dirname, "..", "assets");

// ---- Help ----
function showHelp() {
  console.log(`${PATCHER_NAME} v${VERSION}`);
  console.log("");
  console.log("Supercharge OpenCode with curated skills, plugins, themes, and best-practice configs.");
  console.log("");
  console.log("Usage:");
  console.log("  node patcher/patcher.mjs [options]");
  console.log("  ./install.sh [options]");
  console.log("");
  console.log("Options:");
  console.log("  --help              Show this help");
  console.log("  --dry-run           Simulate without making changes");
  console.log("  --yes               Skip confirmation prompts");
  console.log("  --config-dir <dir>  Specify custom config directory");
  console.log("  --no-theme          Skip theme installation");
  console.log("  --no-plugins        Skip plugin configuration");
  console.log("  --rollback [ts]     Restore from a backup (default: latest)");
  console.log("  --status            Show current patcher status");
  console.log("  --version           Show version");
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
    rollback: false,
    rollbackTs: null,
    configDir: null,
  };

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
  if (flags.help)    { showHelp(); return; }
  if (flags.version) { console.log(VERSION); return; }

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

  // Step 5: Install skills
  log.step("Installing skills...");
  // Skills are bundled in assets/skills/; the patcher copies them to config
  const bundledSkillsDir = join(ASSETS_DIR, "skills");
  if (existsSync(bundledSkillsDir)) {
    const skillNames = readdirSync(bundledSkillsDir).filter(d => {
      const full = join(bundledSkillsDir, d);
      return statSync(full).isDirectory() && existsSync(join(full, "SKILL.md"));
    });
    const configSkillsDir = join(plat.configDir, "skills");
    let installedCount = 0;

    for (const name of skillNames) {
      if (!flags.dryRun) {
        installSkill(join(bundledSkillsDir, name), configSkillsDir, name);
        installedCount++;
      }
    }

    if (flags.dryRun) {
      log.info(`Would install ${skillNames.length} skills`);
    } else {
      log.ok(`${installedCount} skills installed`);
    }

    // Report total
    const totalAfter = listSkills(configSkillsDir).length;
    log.info(`Total skills now: ${totalAfter}`);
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
 * Show current patcher status.
 */
function showStatus(plat) {
  const configDir = plat.configDir;
  const skills = listSkills(join(configDir, "skills"));
  const agentsDir = join(configDir, "agents");
  const commandsDir = join(configDir, "commands");
  const agentsCount = existsSync(agentsDir) ? readdirSync(agentsDir).filter(f => f.endsWith(".md")).length : 0;
  const commandsCount = existsSync(commandsDir) ? readdirSync(commandsDir).filter(f => f.endsWith(".md")).length : 0;
  const themeDir = join(configDir, "themes");
  const modusExists = existsSync(join(themeDir, "modus.json"));

  console.log(`\n  Config directory: ${configDir}`);
  console.log(`  Skills installed: ${skills.length}`);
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

  // Check plugins in config
  const configPath = join(configDir, "opencode.jsonc");
  if (existsSync(configPath)) {
    try {
      const config = parseJsonc(readFileSync(configPath, "utf-8"));
      const plugins = config.plugins || [];
      console.log(`  Plugins configured: ${plugins.length > 0 ? plugins.map(p => typeof p === "string" ? p : p.package).join(", ") : "none"}`);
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
