/**
 * Config merging utilities — theme, CLI, permissions, plugins.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { parseJsonc, writeJson } from "./jsonc.mjs";

/**
 * Set the theme in cli.json.
 * @param {string} cliJsonPath
 * @param {string} themeName
 * @param {"dark"|"light"} [mode="dark"]
 * @returns {boolean} true if changed
 */
export function setCliTheme(cliJsonPath, themeName, mode = "dark") {
  let cli = {};
  let changed = false;

  if (existsSync(cliJsonPath)) {
    const raw = readFileSync(cliJsonPath, "utf-8");
    try {
      cli = parseJsonc(raw);
    } catch {
      // If parse fails, start fresh
      cli = {};
    }
  }

  if (!cli.theme || cli.theme.name !== themeName || cli.theme.mode !== mode) {
    cli.theme = { name: themeName, mode };
    changed = true;
  }

  if (changed) {
    // Ensure plugins array exists for TUI
    if (!cli.plugins) {
      cli.plugins = [];
    }
    mkdirSync(dirname(cliJsonPath), { recursive: true });
    writeFileSync(cliJsonPath, writeJson(cli), "utf-8");
  }

  return changed;
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Add a plugin to opencode.jsonc if not already present.
 * Creates the config file if it does not yet exist.
 * @param {string} configJsonPath
 * @param {string|object} pluginEntry — plugin package string or {package, options} object
 * @returns {boolean} true if added
 */
export function addPlugin(configJsonPath, pluginEntry) {
  let config = {};
  if (existsSync(configJsonPath)) {
    const raw = readFileSync(configJsonPath, "utf-8");
    config = parseJsonc(raw);
  }
  const key = typeof pluginEntry === "string" ? pluginEntry : pluginEntry.package;

  if (!Array.isArray(config.plugins)) {
    config.plugins = [];
  }

  // Check if already present
  const exists = config.plugins.some(p => {
    if (typeof p === "string") return p === key;
    if (typeof p === "object" && p !== null) return p.package === key;
    return false;
  });

  if (exists) return false;

  config.plugins.push(pluginEntry);
  mkdirSync(dirname(configJsonPath), { recursive: true });
  writeFileSync(configJsonPath, writeJson(config), "utf-8");
  return true;
}

/**
 * Safe deep-merge of config additions into existing config.
 * Reads existing JSONC (or creates a new config if absent), parses, merges, writes back as clean JSON.
 *
 * Protected top-level keys are never overwritten (providers, model, $schema).
 *
 * @param {string} configPath
 * @param {object} additions
 * @param {string[]} protectedKeys — top-level keys to preserve
 * @returns {boolean} true if changed
 */
export function mergeConfigAdditions(configPath, additions, protectedKeys = ["providers", "model", "$schema"]) {
  let existing = {};
  let fileExisted = false;
  if (existsSync(configPath)) {
    fileExisted = true;
    const raw = readFileSync(configPath, "utf-8");
    existing = parseJsonc(raw);
  }

  let changed = !fileExisted;
  for (const [key, value] of Object.entries(additions)) {
    if (UNSAFE_KEYS.has(key)) continue;
    if (protectedKeys.includes(key) && key in existing) continue;

    if (!(key in existing)) {
      existing[key] = structuredClone(value);
      changed = true;
    } else if (key === "permissions" && Array.isArray(existing.permissions) && Array.isArray(value)) {
      // Merge permissions with dedup
      const existingKeys = new Set(existing.permissions.map(p => JSON.stringify(p)));
      for (const p of value) {
        const pk = JSON.stringify(p);
        if (!existingKeys.has(pk)) {
          existing.permissions.push(p);
          existingKeys.add(pk);
          changed = true;
        }
      }
    } else if (key === "plugins" && Array.isArray(existing.plugins) && Array.isArray(value)) {
      for (const plugin of value) {
        const pluginKey = typeof plugin === "string" ? plugin : plugin.package;
        const exists = existing.plugins.some(p => {
          if (typeof p === "string") return p === pluginKey;
          if (p && typeof p === "object") return p.package === pluginKey;
          return false;
        });
        if (!exists) {
          existing.plugins.push(plugin);
          changed = true;
        }
      }
    } else if (typeof value === "object" && value !== null && !Array.isArray(value) && typeof existing[key] === "object" && existing[key] !== null) {
      // Recursively merge sub-objects — update existing sub-keys, add missing ones
      for (const [sk, sv] of Object.entries(value)) {
        if (UNSAFE_KEYS.has(sk)) continue;
        if (existing[key][sk] === undefined || JSON.stringify(existing[key][sk]) !== JSON.stringify(sv)) {
          existing[key][sk] = structuredClone(sv);
          changed = true;
        }
      }
    }
  }

  if (changed) {
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(configPath, writeJson(existing), "utf-8");
  }

  return changed;
}

/**
 * Configure root-level `websearch` provider (e.g. "tinyfish" keyless mode).
 * Idempotent and preserves any existing non-matching provider unless `force` is true.
 *
 * @param {string} configPath
 * @param {string} [provider="tinyfish"]
 * @param {object} [opts]
 * @param {boolean} [opts.force=false]
 * @returns {{ changed: boolean, status: "added"|"updated"|"unchanged"|"preserved", current?: string }}
 */
export function setWebsearchProvider(configPath, provider = "tinyfish", opts = {}) {
  let config = {};
  if (existsSync(configPath)) {
    config = parseJsonc(readFileSync(configPath, "utf-8"));
  }

  const existing = config.websearch;
  if (existing && typeof existing === "object" && !Array.isArray(existing)) {
    if (existing.provider === provider) {
      return { changed: false, status: "unchanged", current: provider };
    }
    if (existing.provider && !opts.force) {
      return { changed: false, status: "preserved", current: existing.provider };
    }
  } else if (existing !== undefined && !opts.force) {
    return { changed: false, status: "preserved", current: String(existing) };
  }

  const status = existing === undefined ? "added" : "updated";
  config.websearch = { provider };
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(configPath, writeJson(config), "utf-8");
  return { changed: true, status, current: provider };
}

/**
 * Add or update a single entry under `mcp.servers[serverName]` without touching sibling servers.
 * Idempotent and guards against prototype-pollution server names.
 *
 * @param {string} configPath
 * @param {string} serverName
 * @param {object} serverConfig
 * @returns {{ changed: boolean, status: "added"|"updated"|"unchanged" }}
 */
export function setMcpServer(configPath, serverName, serverConfig) {
  if (!serverName || UNSAFE_KEYS.has(serverName)) {
    throw new Error(`Invalid MCP server name: ${serverName}`);
  }

  let config = {};
  if (existsSync(configPath)) {
    config = parseJsonc(readFileSync(configPath, "utf-8"));
  }

  if (!config.mcp || typeof config.mcp !== "object" || Array.isArray(config.mcp)) {
    config.mcp = {};
  }
  if (!config.mcp.servers || typeof config.mcp.servers !== "object" || Array.isArray(config.mcp.servers)) {
    config.mcp.servers = {};
  }

  const existing = config.mcp.servers[serverName];
  if (existing !== undefined && JSON.stringify(existing) === JSON.stringify(serverConfig)) {
    return { changed: false, status: "unchanged" };
  }

  const status = existing === undefined ? "added" : "updated";
  config.mcp.servers[serverName] = structuredClone(serverConfig);
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(configPath, writeJson(config), "utf-8");
  return { changed: true, status };
}
