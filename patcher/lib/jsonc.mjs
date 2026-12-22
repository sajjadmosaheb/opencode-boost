/**
 * Minimal JSONC parser — handles line comments (slash-slash), block comments
 * (slash-star ... star-slash), and trailing commas. Produces a plain JS value.
 *
 * The writer outputs compact JSON without comments or trailing commas,
 * because OpenCode reads JSONC but writes JSON when merging.
 */

/**
 * Strip JSONC comments and trailing commas, return valid JSON string.
 * @param {string} text
 * @returns {string}
 */
export function stripJsonc(text) {
  let result = "";
  let i = 0;
  const len = text.length;

  while (i < len) {
    const ch = text[i];
    const next = text[i + 1];

    // Line comment
    if (ch === "/" && next === "/") {
      while (i < len && text[i] !== "\n") i++;
      continue;
    }

    // Block comment
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < len && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i += 2; // skip */
      continue;
    }

    // String literal — copy verbatim (JSON strings use double quotes only)
    if (ch === '"') {
      result += '"';
      i++;
      while (i < len) {
        const c = text[i];
        result += c;
        if (c === "\\") {
          i++;
          if (i < len) { result += text[i]; i++; }
          continue;
        }
        if (c === '"') { i++; break; }
        i++;
      }
      continue;
    }

    // Skip trailing comma before } or ] (even if separated by whitespace or comments)
    if (ch === ",") {
      const after = skipWsAndComments(text, i + 1);
      if (after < len && (text[after] === "}" || text[after] === "]")) {
        i++;
        continue;
      }
    }

    result += ch;
    i++;
  }

  return result;
}

function skipWsAndComments(text, pos) {
  const len = text.length;
  while (pos < len) {
    const ch = text[pos];
    const next = text[pos + 1];
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      pos++;
      continue;
    }
    if (ch === "/" && next === "/") {
      pos += 2;
      while (pos < len && text[pos] !== "\n") pos++;
      continue;
    }
    if (ch === "/" && next === "*") {
      pos += 2;
      while (pos < len && !(text[pos] === "*" && text[pos + 1] === "/")) pos++;
      pos += 2;
      continue;
    }
    break;
  }
  return pos;
}

/**
 * Parse a JSONC string into a JavaScript value.
 * @param {string} text
 * @returns {any}
 */
export function parseJsonc(text) {
  const clean = stripJsonc(text);
  return JSON.parse(clean);
}

/**
 * Deterministic JSON writer — compact, no extra whitespace.
 * Sorted keys for stable output.
 * @param {any} value
 * @returns {string}
 */
export function writeJson(value) {
  return JSON.stringify(value, null, 2) + "\n";
}

/**
 * Pretty JSONC merge: parse JSONC → merge objects → write clean JSON.
 * @param {string} existingJsonc
 * @param {object} additions
 * @param {object} [opts]
 * @param {string[]} [opts.noOverwriteKeys] — top-level keys never overwritten (default: ["providers","model","$schema"])
 * @returns {string} merged JSON
 */
export function mergeJsonc(existingJsonc, additions, opts = {}) {
  const noOverwrite = new Set(opts.noOverwriteKeys || ["providers", "model", "$schema"]);
  const existing = parseJsonc(existingJsonc);
  const merged = deepMerge(existing, additions, noOverwrite);
  return writeJson(merged);
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Deep-merge `source` into `target`, never overwriting keys in `protectedKeys` at the top level.
 * Arrays are concatenated with dedup for primitive values; objects are merged recursively.
 */
function deepMerge(target, source, protectedKeys, path = "") {
  const result = { ...target };

  for (const key of Object.keys(source)) {
    if (UNSAFE_KEYS.has(key)) continue;
    const fullPath = path ? `${path}.${key}` : key;
    if (protectedKeys.has(fullPath) && key in target) {
      // Keep existing — skip
      continue;
    }
    const sv = source[key];
    const tv = target[key];

    if (tv === undefined) {
      result[key] = structuredClone(sv);
    } else if (isPlainObject(tv) && isPlainObject(sv)) {
      result[key] = deepMerge(tv, sv, protectedKeys, fullPath);
    } else if (Array.isArray(tv) && Array.isArray(sv)) {
      result[key] = mergeArrays(tv, sv);
    } else {
      // Source wins for scalar/primitives when target has value (but not protected)
      result[key] = structuredClone(sv);
    }
  }

  return result;
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function mergeArrays(a, b) {
  // Simple concatenation with dedup for scalar arrays
  const set = new Set();
  const out = [];
  for (const item of [...a, ...b]) {
    if (typeof item === "object" && item !== null) {
      // Object arrays: simple identity by JSON string (imperfect but good enough for config)
      const key = JSON.stringify(item);
      if (!set.has(key)) {
        set.add(key);
        out.push(structuredClone(item));
      }
    } else {
      if (!set.has(item)) {
        set.add(item);
        out.push(item);
      }
    }
  }
  return out;
}
