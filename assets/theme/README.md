# Antigravity-like custom theme for OpenCode (Linux + Windows)

Dark palette sampled from the Antigravity screenshot: near-black blue-gray
background (`#0b0e14`), steel-blue accent/links (`#4f8ff7`), muted gray text.
Two surfaces need two files — OpenCode has no single theme switch:

## 1. Terminal UI (TUI) theme — `antigravity.json`

| OS | Place the file at |
|---|---|
| Linux/macOS | `~/.config/opencode/themes/antigravity.json` |
| Windows | `%USERPROFILE%\.config\opencode\themes\antigravity.json` |

Then set the theme name in `~/.config/opencode/cli.json` (same path on Windows):

```json
{ "theme": { "name": "antigravity", "mode": "dark" } }
```

On this Linux machine both are already installed that way.

## 2. Desktop app theme — GUI plugin `antigravity-theme/`

Copy the whole `antigravity-theme` folder (`plugin.toml` + `init.js`) to:

| OS | Desktop plugins directory |
|---|---|
| Linux | `~/.local/share/rune-opencode/plugins/antigravity-theme/` (this machine's stable build uses `rune-opencode.stable` — a symlink from the plain name is installed too) |
| Windows | `%APPDATA%\rune-opencode\plugins\antigravity-theme\` (if your build's data folder is `rune-opencode.stable`, use that name instead) |

Then restart OpenCode Desktop. First run asks **"Enable plugin?"** — approve it
(the app remembers the files' hash; editing them asks again). The theme then
appears in **Settings → Appearance** as `antigravity-theme:antigravity` —
select it once; there is no API to force-select a theme silently.

## Notes / honest limits

- The plugin only registers colors; layout, the Artifact timeline card, and
  the RTL button from Antigravity have no OpenCode equivalent and are not faked.
- `cli.json` governs the terminal client only; the desktop theme above is a
  separate selection. Both now use the same colors.
