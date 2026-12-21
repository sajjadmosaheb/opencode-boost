/**
 * Tests for the patcher core modules.
 * Run: node --test patcher/test/patcher.test.mjs
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIR = path.join(__dirname, "..", "lib");

// Eager-import all modules
let platformMod, jsoncMod, mergeMod, fsopsMod;

before(async () => {
  platformMod = await import(path.join(LIB_DIR, "platform.mjs"));
  jsoncMod = await import(path.join(LIB_DIR, "jsonc.mjs"));
  mergeMod = await import(path.join(LIB_DIR, "merge.mjs"));
  fsopsMod = await import(path.join(LIB_DIR, "fsops.mjs"));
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
    assert.ok(p.configDir.includes("AppData\\Roaming\\opencode"));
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
});
