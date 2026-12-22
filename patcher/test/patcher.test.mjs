/**
 * Tests for the patcher core modules.
 * Run: node --test patcher/test/patcher.test.mjs
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIR = path.join(__dirname, "..", "lib");
const PATCHER_BIN = path.join(__dirname, "..", "patcher.mjs");

// Eager-import all modules
let platformMod, jsoncMod, mergeMod, fsopsMod;

before(async () => {
  platformMod = await import(pathToFileURL(path.join(LIB_DIR, "platform.mjs")).href);
  jsoncMod = await import(pathToFileURL(path.join(LIB_DIR, "jsonc.mjs")).href);
  mergeMod = await import(pathToFileURL(path.join(LIB_DIR, "merge.mjs")).href);
  fsopsMod = await import(pathToFileURL(path.join(LIB_DIR, "fsops.mjs")).href);
});

// ---- Platform ----
describe("platform", () => {
  it("detects linux", () => {
    const p = platformMod.detectPlatform({ platform: "linux", homedir: "/home/user" });
    assert.equal(p.os, "linux");
    assert.ok(p.configDir.includes("/.config/opencode"));
    assert.ok(p.cliNames.includes("opencode-cli"));
  });

  it("detects macOS", () => {
    const p = platformMod.detectPlatform({ platform: "darwin", homedir: "/Users/user" });
    assert.equal(p.os, "macos");
    assert.ok(p.configDir.includes("/.config/opencode"));
  });

  it("detects Windows", () => {
    const p = platformMod.detectPlatform({
      platform: "win32",
      homedir: "C:\\Users\\user",
      env: { APPDATA: "C:\\Users\\user\\AppData\\Roaming" }
    });
    assert.equal(p.os, "windows");
    assert.ok(p.configDir.includes(".config/opencode"));
  });

  it("respects XDG_CONFIG_HOME", () => {
    const p = platformMod.detectPlatform({
      platform: "linux",
      homedir: "/home/user",
      env: { XDG_CONFIG_HOME: "/custom/config" }
    });
    assert.equal(p.configDir, "/custom/config/opencode");
  });

  it("respects configDir override", () => {
    const p = platformMod.detectPlatform({ configDir: "/tmp/test-opencode", env: {} });
    assert.equal(p.configDir, "/tmp/test-opencode");
  });
});

// ---- JSONC ----
describe("jsonc", () => {
  it("parses vanilla JSON", () => {
    const v = jsoncMod.parseJsonc('{"a":1,"b":"hello"}');
    assert.deepEqual(v, { a: 1, b: "hello" });
  });

  it("strips line comments", () => {
    const v = jsoncMod.parseJsonc('{\n// comment\n"a":1\n}');
    assert.deepEqual(v, { a: 1 });
  });

  it("strips block comments", () => {
    const v = jsoncMod.parseJsonc('{/* block */"a":1}');
    assert.deepEqual(v, { a: 1 });
  });

  it("handles trailing commas", () => {
    const v = jsoncMod.parseJsonc('{"a":1,"b":2,}');
    assert.deepEqual(v, { a: 1, b: 2 });
  });

  it("handles strings with special chars", () => {
    const v = jsoncMod.parseJsonc('{"a":"// not a comment","b":"/* not block"}');
    assert.deepEqual(v, { a: "// not a comment", b: "/* not block" });
  });

  it("writeJson produces parseable output", () => {
    const a = jsoncMod.writeJson({ z: 1, a: 2 });
    const parsed = JSON.parse(a);
    assert.equal(parsed.z, 1);
    assert.equal(parsed.a, 2);
  });

  it("mergeJsonc preserves protected keys", () => {
    const existing = JSON.stringify({
      providers: { openai: { key: "sk-xxx" } },
      model: "gpt-4",
      $schema: "https://opencode.ai/config.json",
      experimental: { todo: false }
    });
    const additions = {
      model: "should-not-override",
      providers: { openai: { key: "should-not-override" } },
      experimental: { todo: true }
    };
    const merged = jsoncMod.mergeJsonc(existing, additions);
    const parsed = JSON.parse(merged);
    assert.equal(parsed.model, "gpt-4");
    assert.equal(parsed.providers.openai.key, "sk-xxx");
    assert.equal(parsed.experimental.todo, true);
  });

  it("mergeJsonc unions arrays", () => {
    const existing = JSON.stringify({ plugins: ["plugin-a"] });
    const additions = { plugins: ["plugin-b"] };
    const merged = JSON.parse(jsoncMod.mergeJsonc(existing, additions));
    assert.deepEqual(merged.plugins, ["plugin-a", "plugin-b"]);
  });
});

// ---- Merge ----
describe("merge", () => {
  let tmpDir;
  before(() => {
    tmpDir = fs.mkdtempSync(path.join(tmpdir(), "merge-test-"));
  });
  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("setCliTheme creates cli.json with theme", () => {
    const cliPath = path.join(tmpDir, "cli.json");
    const changed = mergeMod.setCliTheme(cliPath, "modus", "dark");
    assert.ok(changed);

    const content = JSON.parse(fs.readFileSync(cliPath, "utf-8"));
    assert.deepEqual(content.theme, { name: "modus", mode: "dark" });
    assert.ok(Array.isArray(content.plugins));
  });

  it("setCliTheme is idempotent", () => {
    const cliPath = path.join(tmpDir, "cli.json");
    const changed = mergeMod.setCliTheme(cliPath, "modus", "dark");
    assert.equal(changed, false);
  });

  it("addPlugin adds to opencode.jsonc", () => {
    const configPath = path.join(tmpDir, "opencode.jsonc");
    fs.writeFileSync(configPath, '{}');
    const added = mergeMod.addPlugin(configPath, { package: "opencode-pty/v2", options: { autostart: false } });
    assert.ok(added);

    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    assert.equal(config.plugins.length, 1);
    assert.equal(config.plugins[0].package, "opencode-pty/v2");
  });

  it("addPlugin skips duplicates", () => {
    const configPath = path.join(tmpDir, "opencode.jsonc");
    const added = mergeMod.addPlugin(configPath, { package: "opencode-pty/v2", options: { autostart: false } });
    assert.equal(added, false);
  });

  it("mergeConfigAdditions deep-merges experimental", () => {
    const configPath = path.join(tmpDir, "merge-test.jsonc");
    fs.writeFileSync(configPath, JSON.stringify({ model: "keep-me", experimental: { todo: false } }));
    mergeMod.mergeConfigAdditions(configPath, { experimental: { todo: true }, permissions: [{ action: "shell", resource: "pwd", effect: "allow" }] });
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    assert.equal(config.model, "keep-me");
    assert.equal(config.experimental.todo, true);
    assert.equal(config.permissions.length, 1);
  });
});

// ---- FSOps ----
describe("fsops", () => {
  let tmpDir;
  before(() => {
    tmpDir = fs.mkdtempSync(path.join(tmpdir(), "fsops-test-"));
    fs.mkdirSync(path.join(tmpDir, "skills", "test-skill"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "opencode.jsonc"), '{"model":"test"}');
    fs.writeFileSync(path.join(tmpDir, "skills", "test-skill", "SKILL.md"), "---\nname: test-skill\n---\nContent");
  });
  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("createBackup saves config", () => {
    const { backupDir, manifest } = fsopsMod.createBackup(tmpDir);
    assert.ok(fs.existsSync(backupDir));
    assert.ok(fs.existsSync(path.join(backupDir, "opencode.jsonc")));
    assert.ok(fs.existsSync(path.join(backupDir, "skills", "test-skill", "SKILL.md")));
    assert.ok(manifest.files.includes("opencode.jsonc"));
  });

  it("latestBackup finds the backup", () => {
    const lb = fsopsMod.latestBackup(tmpDir);
    assert.ok(lb);
    assert.ok(fs.existsSync(lb));
  });

  it("restoreBackup restores files", () => {
    fs.writeFileSync(path.join(tmpDir, "opencode.jsonc"), '{"model":"modified"}');
    const lb = fsopsMod.latestBackup(tmpDir);
    fsopsMod.restoreBackup(lb, tmpDir);
    const content = JSON.parse(fs.readFileSync(path.join(tmpDir, "opencode.jsonc"), "utf-8"));
    assert.equal(content.model, "test");
  });

  it("listSkills returns correct names", () => {
    const skills = fsopsMod.listSkills(path.join(tmpDir, "skills"));
    assert.deepEqual(skills, ["test-skill"]);
  });

  it("installSkill copies directory", () => {
    const source = path.join(tmpDir, "skills", "test-skill");
    const destDir = path.join(tmpDir, "skills2");
    fs.mkdirSync(destDir, { recursive: true });
    fsopsMod.installSkill(source, destDir, "copied-skill");
    assert.ok(fs.existsSync(path.join(destDir, "copied-skill", "SKILL.md")));
  });

  it("removeSkill removes directory", () => {
    const skillsDir = path.join(tmpDir, "skills");
    fsopsMod.removeSkill(skillsDir, "test-skill");
    assert.equal(fs.existsSync(path.join(skillsDir, "test-skill")), false);
  });

  it("blocks path traversal in resolveBackupDir", () => {
    assert.throws(() => fsopsMod.resolveBackupDir(tmpDir, "../outside"), /Invalid backup timestamp/);
    assert.throws(() => fsopsMod.resolveBackupDir(tmpDir, "../../etc"), /Invalid backup timestamp/);
    assert.throws(() => fsopsMod.resolveBackupDir(tmpDir, ".."), /Invalid backup timestamp/);
    const ok = fsopsMod.resolveBackupDir(tmpDir, "2026-12-22T12-00-00-000Z");
    assert.ok(ok.endsWith("2026-12-22T12-00-00-000Z"));
  });

  it("blocks path traversal in restoreBackup manifest", () => {
    const evilDir = path.join(tmpDir, "evil-backup");
    fs.mkdirSync(evilDir, { recursive: true });
    fs.writeFileSync(
      path.join(evilDir, "manifest.json"),
      JSON.stringify({ files: ["../../escape.txt"], dirs: [] })
    );
    assert.throws(() => fsopsMod.restoreBackup(evilDir, tmpDir), /Unsafe/);
  });

  it("createBackup deduplicates extraDirs", () => {
    fs.mkdirSync(path.join(tmpDir, "themes"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "themes", "modus.json"), "{}");
    const { manifest } = fsopsMod.createBackup(tmpDir, [path.join(tmpDir, "themes")]);
    assert.equal(manifest.dirs.filter(d => d === "themes").length, 1);
  });
});

// ---- Security & Edge Cases ----
describe("security & edge cases", () => {
  let tmpDir;
  before(() => {
    tmpDir = fs.mkdtempSync(path.join(tmpdir(), "edge-test-"));
  });
  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("parses trailing comma followed by line or block comments", () => {
    const v1 = jsoncMod.parseJsonc('{"a": 1, // comment\n}');
    assert.deepEqual(v1, { a: 1 });
    const v2 = jsoncMod.parseJsonc('{"a": [1, 2, /* trailing */ ]}');
    assert.deepEqual(v2, { a: [1, 2] });
  });

  it("ignores prototype pollution keys in mergeJsonc and mergeConfigAdditions", () => {
    const merged = JSON.parse(
      jsoncMod.mergeJsonc('{"a": 1}', JSON.parse('{"__proto__": {"polluted": true}, "safe": 2}'))
    );
    assert.equal(merged.safe, 2);
    assert.equal(({}).polluted, undefined);

    const cfgPath = path.join(tmpDir, "fresh-opencode.jsonc");
    const changed = mergeMod.mergeConfigAdditions(
      cfgPath,
      JSON.parse('{"__proto__": {"polluted": true}, "experimental": {"todo": true}}')
    );
    assert.equal(changed, true);
    assert.equal(({}).polluted, undefined);
    const saved = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
    assert.equal(saved.experimental.todo, true);
  });

  it("creates opencode.jsonc on fresh install for mergeConfigAdditions and addPlugin", () => {
    const freshPath = path.join(tmpDir, "sub", "opencode.jsonc");
    assert.equal(fs.existsSync(freshPath), false);
    const added = mergeMod.addPlugin(freshPath, { package: "opencode-pty/v2", options: { autostart: false } });
    assert.equal(added, true);
    assert.equal(fs.existsSync(freshPath), true);
    const saved = JSON.parse(fs.readFileSync(freshPath, "utf-8"));
    assert.equal(saved.plugins[0].package, "opencode-pty/v2");
  });
});

// ---- End-to-End CLI ----
describe("cli e2e", () => {
  let tmpDir;
  before(() => {
    tmpDir = fs.mkdtempSync(path.join(tmpdir(), "e2e-opencode-"));
  });
  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("installs full stack (config, theme, plugins, skills, agents, commands, knowledge) and rolls back cleanly", () => {
    // Seed existing user config that must survive
    fs.writeFileSync(
      path.join(tmpDir, "opencode.jsonc"),
      JSON.stringify({ model: "local/qwen", providers: { local: { apiKey: "secret-keep" } } }, null, 2)
    );

    // Dry run should not create skills/agents/commands
    execFileSync(process.execPath, [PATCHER_BIN, "--dry-run", "--config-dir", tmpDir], { stdio: "pipe" });
    assert.equal(fs.existsSync(path.join(tmpDir, "agents")), false);

    // Full install with --no-plugins first to verify --no-plugins is respected
    execFileSync(process.execPath, [PATCHER_BIN, "--yes", "--no-plugins", "--config-dir", tmpDir], { stdio: "pipe" });
    const cfgNoPlugins = JSON.parse(fs.readFileSync(path.join(tmpDir, "opencode.jsonc"), "utf-8"));
    assert.equal(cfgNoPlugins.model, "local/qwen");
    assert.equal(cfgNoPlugins.providers.local.apiKey, "secret-keep");
    assert.equal(cfgNoPlugins.plugins, undefined);

    // Verify agents, commands, skills, theme, AGENTS.md, knowledge installed
    assert.ok(fs.existsSync(path.join(tmpDir, "AGENTS.md")));
    assert.ok(fs.existsSync(path.join(tmpDir, "agents", "advisor.md")));
    assert.ok(fs.existsSync(path.join(tmpDir, "commands", "plan.md")));
    assert.ok(fs.existsSync(path.join(tmpDir, "themes", "modus.json")));
    assert.ok(fs.existsSync(path.join(tmpDir, "knowledge", "README.md")));
    const installedSkills = fsopsMod.listSkills(path.join(tmpDir, "skills"));
    assert.ok(installedSkills.length >= 174, `Expected >= 174 skills, got ${installedSkills.length}`);
    for (const s of ["office-docx", "office-xlsx", "office-pptx", "pdf-tools", "paper-decomposition"]) {
      assert.ok(installedSkills.includes(s), `Expected MIT skill ${s} to be installed`);
    }

    // Verify status runs cleanly
    const statusOut = execFileSync(process.execPath, [PATCHER_BIN, "--status", "--config-dir", tmpDir], { encoding: "utf-8" });
    assert.match(statusOut, /Subagents installed: 5/);
    assert.match(statusOut, /Slash commands installed: 7/);

    // Verify rollback restores original config
    execFileSync(process.execPath, [PATCHER_BIN, "--rollback", "--config-dir", tmpDir], { stdio: "pipe" });
    const restored = JSON.parse(fs.readFileSync(path.join(tmpDir, "opencode.jsonc"), "utf-8"));
    assert.equal(restored.experimental, undefined);
    assert.equal(restored.providers.local.apiKey, "secret-keep");
  });
});

// ---- Catalog Hygiene & License Compliance ----
describe("catalog hygiene", () => {
  it("all bundled skills have valid frontmatter and zero proprietary or personal leaks", () => {
    const skillsRoot = path.join(__dirname, "..", "..", "assets", "skills");
    const dirs = fs.readdirSync(skillsRoot).filter(d => fs.statSync(path.join(skillsRoot, d)).isDirectory());
    assert.equal(dirs.length, 174);

    for (const dir of dirs) {
      const skillFile = path.join(skillsRoot, dir, "SKILL.md");
      assert.ok(fs.existsSync(skillFile), `Missing SKILL.md in ${dir}`);
      const content = fs.readFileSync(skillFile, "utf-8");
      assert.match(content, /^---[\s\S]*?name:/m, `Missing name in frontmatter for ${dir}`);
      assert.doesNotMatch(content, /^license:\s*Proprietary/im, `Proprietary skill found: ${dir}`);
      assert.doesNotMatch(content, /C:\\Users\\sajjad|\/home\/sajjad|exa\.language_server_pb/i, `Leaked internal/personal path in ${dir}`);
    }
  });
});
