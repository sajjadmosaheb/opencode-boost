/**
 * Platform detection — maps OS to OpenCode config paths and CLI names.
 *
 * OpenCode on all platforms stores config in the XDG_CONFIG_HOME / `~/.config/opencode/`
 * directory. The desktop app on macOS uses ~/Library/Application Support/opencode for its data,
 * but the config directory is the same XDG path across all three OSes.
 *
 * Reference: https://opencode.ai/v2/docs/config/#locations
 */

const NODE_PLATFORM = process.platform;
const NODE_HOMEDIR = process.env.HOME || process.env.USERPROFILE || "/tmp";
const NODE_XDG = process.env.XDG_CONFIG_HOME || null;

/**
 * @param {object} [opts]
 * @param {string} [opts.platform]   — override for testing ("linux"|"darwin"|"win32")
 * @param {object} [opts.env]        — override process.env
 * @param {string} [opts.homedir]    — override home directory
 * @returns {{ os: string, configDir: string, cliNames: string[], dataHints: object }}
 */
export function detectPlatform(opts = {}) {
  const platform = opts.platform || NODE_PLATFORM;
  const env = opts.env || process.env;
  const homedir = opts.homedir || NODE_HOMEDIR;

  let os;
  if (platform === "win32") os = "windows";
  else if (platform === "darwin") os = "macos";
  else if (platform === "linux") os = "linux";
  else os = platform; // fallback

  // OpenCode stores global config in XDG_CONFIG_HOME/opencode on all platforms.
  // On macOS/Linux it's ~/.config/opencode; on Windows it's the same XDG-style path.
  // Windows data (AGENTS.md, themes, knowledge) lives in %APPDATA%/opencode but
  // config (opencode.jsonc) and skills are in ~/.config/opencode.
  const xdgConfig = env.XDG_CONFIG_HOME || null;
  let configDir;
  if (opts.configDir) {
    configDir = opts.configDir;
  } else if (xdgConfig) {
    configDir = `${xdgConfig}/opencode`;
  } else if (os === "windows") {
    configDir = `${homedir}/.config/opencode`;
  } else {
    configDir = `${homedir}/.config/opencode`;
  }

  // CLI binary names for this platform
  const cliNames = ["opencode-cli", "opencode"];

  // Desktop data directory hints (read-only — patcher never writes desktop DB)
  const dataHints = {};
  if (os === "macos") {
    dataHints.desktopData = `${homedir}/Library/Application Support/opencode`;
  } else if (os === "linux") {
    // Desktop data can be in ~/.local/share/opencode or flatpak paths
    const xdgData = env.XDG_DATA_HOME || `${homedir}/.local/share`;
    dataHints.desktopData = `${xdgData}/opencode`;
    dataHints.flatpakPath = `${homedir}/.var/app/ai.opencode.app`;
  } else if (os === "windows") {
    dataHints.desktopData = `${env.LOCALAPPDATA || `${homedir}\\AppData\\Local`}\\opencode`;
  }
  dataHints.desktopDb = `${dataHints.desktopData}/opencode.sqlite`;

  return { os, configDir, cliNames, dataHints };
}
