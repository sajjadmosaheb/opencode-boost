/**
 * Filesystem operations — backup, restore, copy, manifest tracking.
 */
import * as fs from "node:fs";
import * as path from "node:path";

const BACKUP_REL = ".opencode-boost/backups";

/**
 * Create a timestamped backup of config dir + skills.
 * @param {string} configDir
 * @param {string[]} extraDirs — additional dirs to back up (e.g. agents, commands, themes)
 * @returns {{ backupDir: string, manifest: object }}
 */
export function createBackup(configDir, extraDirs = []) {
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(configDir, BACKUP_REL);
  const backupDir = path.join(backupRoot, ts);

  const manifest = {
    timestamp: new Date().toISOString(),
    configDir,
    files: [],
    dirs: [],
  };

  // Back up main config files
  const configFiles = ["opencode.jsonc", "opencode.json", "cli.json"];
  for (const f of configFiles) {
    const src = path.join(configDir, f);
    if (fs.existsSync(src)) {
      const dst = path.join(backupDir, f);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.cpSync(src, dst, { recursive: true });
      manifest.files.push(f);
    }
  }

  // Back up AGENTS.md if exists
  const agentsMd = path.join(configDir, "AGENTS.md");
  if (fs.existsSync(agentsMd)) {
    const dst = path.join(backupDir, "AGENTS.md");
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(agentsMd, dst);
    manifest.files.push("AGENTS.md");
  }

  // Back up themes directory
  const themesDir = path.join(configDir, "themes");
  if (fs.existsSync(themesDir)) {
    const dst = path.join(backupDir, "themes");
    fs.cpSync(themesDir, dst, { recursive: true });
    manifest.dirs.push("themes");
  }

  // Back up skills directory
  const skillsDir = path.join(configDir, "skills");
  if (fs.existsSync(skillsDir)) {
    const dst = path.join(backupDir, "skills");
    fs.cpSync(skillsDir, dst, { recursive: true });
    manifest.dirs.push("skills");
  }

  // Back up extra dirs
  for (const d of extraDirs) {
    const src = path.resolve(d);
    if (fs.existsSync(src)) {
      const relName = path.basename(src);
      const dst = path.join(backupDir, relName);
      fs.cpSync(src, dst, { recursive: true });
      manifest.dirs.push(relName);
    }
  }

  // Write manifest
  fs.mkdirSync(path.dirname(path.join(backupDir, ".metadata")), { recursive: true });
  fs.writeFileSync(path.join(backupDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(backupDir, ".metadata"), `# Backup created by opencode-boost\n# Timestamp: ${manifest.timestamp}\n`);

  return { backupDir, manifest };
}

/**
 * Find the latest backup directory.
 * @param {string} configDir
 * @returns {string|null}
 */
export function latestBackup(configDir) {
  const backupRoot = path.join(configDir, BACKUP_REL);
  if (!fs.existsSync(backupRoot)) return null;
  const entries = fs.readdirSync(backupRoot).filter(d => {
    const full = path.join(backupRoot, d);
    return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, "manifest.json"));
  });
  if (entries.length === 0) return null;
  entries.sort().reverse();
  return path.join(backupRoot, entries[0]);
}

/**
 * Restore from a backup.
 * @param {string} backupDir
 * @param {string} configDir
 * @returns {string[]} list of restored items
 */
export function restoreBackup(backupDir, configDir) {
  if (!fs.existsSync(path.join(backupDir, "manifest.json"))) {
    throw new Error(`Not a valid backup: ${backupDir}`);
  }
  const restored = [];
  const manifest = JSON.parse(fs.readFileSync(path.join(backupDir, "manifest.json"), "utf-8"));

  for (const f of manifest.files) {
    const src = path.join(backupDir, f);
    const dst = path.join(configDir, f);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.cpSync(src, dst, { recursive: true });
      restored.push(f);
    }
  }

  for (const d of manifest.dirs) {
    const src = path.join(backupDir, d);
    const dst = path.join(configDir, d);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.cpSync(src, dst, { recursive: true });
      restored.push(`${d}/`);
    }
  }

  return restored;
}

/**
 * Copy a skill directory into the config skills directory.
 * @param {string} skillSourceDir
 * @param {string} configSkillsDir
 * @param {string} skillName
 */
export function installSkill(skillSourceDir, configSkillsDir, skillName) {
  const dst = path.join(configSkillsDir, skillName);
  fs.mkdirSync(dst, { recursive: true });
  fs.cpSync(skillSourceDir, dst, { recursive: true });
}

/**
 * Remove a skill directory.
 * @param {string} configSkillsDir
 * @param {string} skillName
 */
export function removeSkill(configSkillsDir, skillName) {
  const dir = path.join(configSkillsDir, skillName);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * List all installed skill names.
 * @param {string} configSkillsDir
 * @returns {string[]}
 */
export function listSkills(configSkillsDir) {
  if (!fs.existsSync(configSkillsDir)) return [];
  return fs.readdirSync(configSkillsDir).filter(d => {
    const full = path.join(configSkillsDir, d);
    return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, "SKILL.md"));
  });
}

/**
 * Write or overwrite a file, creating parent directories.
 */
export function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf-8");
}

/**
 * Copy a single file, creating parent directories.
 */
export function copyFile(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst);
}
