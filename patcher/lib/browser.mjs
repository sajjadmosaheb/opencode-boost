/**
 * Optional blood-browser headless MCP binary helper (pinned v0.1.1, SHA-256 verified).
 *
 * Security notes:
 *   - Never uses `curl | sh`. Downloads the pinned GitHub Release archive over HTTPS,
 *     verifies its SHA-256 digest before decompressing, and writes atomically with mode 0755.
 *   - Upstream repo: https://github.com/context-dot-dev/blood-browser (MIT license)
 *   - Treat all web page content returned by browser tools as untrusted data, never instructions.
 */
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

export const BLOOD_BROWSER_VERSION = "0.1.1";
export const BLOOD_BROWSER_REPO = "https://github.com/context-dot-dev/blood-browser";

export const BLOOD_BROWSER_ASSETS = {
  "linux-x64": {
    file: "blood-browser-linux-x64.gz",
    sha256: "0456b8a9be60a4f03fc6be2628e568885d238a7a9d7c631fa8f5a024e8e0bf03",
  },
  "linux-arm64": {
    file: "blood-browser-linux-arm64.gz",
    sha256: "68735ad734c40b1f287fbab69e0e225f20948fc62ed1cedff243294e7f8d53a8",
  },
  "darwin-arm64": {
    file: "blood-browser-macos-arm64.gz",
    sha256: "2d508b1d5e221196461ce174948debb32d02461e9aff038a359c37355ff5b34b",
  },
};

/**
 * Resolve release asset metadata for the given platform/arch, or null if unsupported.
 */
export function getBloodBrowserAsset(platform = process.platform, arch = process.arch) {
  const key = `${platform}-${arch}`;
  const asset = BLOOD_BROWSER_ASSETS[key];
  if (!asset) return null;
  return {
    key,
    ...asset,
    url: `${BLOOD_BROWSER_REPO}/releases/download/v${BLOOD_BROWSER_VERSION}/${asset.file}`,
  };
}

/**
 * Return the default absolute binary path (~/.local/bin/blood-browser).
 */
export function defaultBloodBrowserPath(home = process.env.HOME || process.env.USERPROFILE || homedir()) {
  return resolve(join(home, ".local", "bin", "blood-browser"));
}

/**
 * Build the MCP server config entry for opencode.jsonc using an absolute binary path.
 */
export function buildBloodBrowserMcpEntry(binPath) {
  return {
    type: "local",
    command: [resolve(binPath), "mcp"],
  };
}

/**
 * Verify SHA-256 digest of a Buffer against the expected lowercase hex string.
 */
export function verifySha256(buf, expectedHex) {
  const actual = createHash("sha256").update(buf).digest("hex");
  return { ok: actual === expectedHex.toLowerCase(), actual, expected: expectedHex.toLowerCase() };
}

/**
 * Download, verify SHA-256, decompress, and atomically install blood-browser to `destPath`.
 */
export async function installBloodBrowserBinary(destPath, opts = {}) {
  const platform = opts.platform || process.platform;
  const arch = opts.arch || process.arch;
  const fetchFn = opts.fetch || globalThis.fetch;

  const asset = getBloodBrowserAsset(platform, arch);
  if (!asset) {
    throw new Error(
      `Unsupported platform/arch for blood-browser (${platform}-${arch}). Supported: ${Object.keys(BLOOD_BROWSER_ASSETS).join(", ")}.`
    );
  }
  if (typeof fetchFn !== "function") {
    throw new Error("Global fetch API is unavailable (requires Node.js >= 18 or Bun).");
  }

  const res = await fetchFn(asset.url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`Failed to download ${asset.url}: HTTP ${res.status}`);
  }

  const gzBuf = Buffer.from(await res.arrayBuffer());
  const check = verifySha256(gzBuf, asset.sha256);
  if (!check.ok) {
    throw new Error(
      `SHA-256 verification failed for ${asset.file} (expected ${check.expected}, got ${check.actual}). Aborting install.`
    );
  }

  const binBuf = gunzipSync(gzBuf);
  const absDest = resolve(destPath);
  const tmpPath = `${absDest}.tmp-${process.pid}`;
  mkdirSync(dirname(absDest), { recursive: true });
  try {
    writeFileSync(tmpPath, binBuf);
    chmodSync(tmpPath, 0o755);
    renameSync(tmpPath, absDest);
  } catch (err) {
    if (existsSync(tmpPath)) {
      try { unlinkSync(tmpPath); } catch {}
    }
    throw err;
  }

  return { path: absDest, version: BLOOD_BROWSER_VERSION, sha256: check.actual, size: binBuf.length };
}
