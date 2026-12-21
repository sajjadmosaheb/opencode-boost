#!/usr/bin/env bash
#
# opencode-boost — install.sh
# Linux / macOS installer
#
# Usage:
#   ./install.sh                  # Apply patcher
#   ./install.sh --dry-run        # Preview without changes
#   ./install.sh --help           # Full help
#   ./install.sh --rollback       # Restore latest backup
#   ./install.sh --status         # Show patcher status
#
# Requirements: Node.js >= 18 or Bun
# ---------------------------------------------------------------------------

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PATCHER="$SCRIPT_DIR/patcher/patcher.mjs"

# ---- Find Node.js or Bun ----
find_runner() {
  if command -v node &>/dev/null; then
    NODE_VER=$(node -e "console.log(process.version.slice(1).split('.')[0])" 2>/dev/null || echo "0")
    if [ "$NODE_VER" -ge 18 ] 2>/dev/null; then
      echo "node"
      return
    fi
  fi

  if command -v bun &>/dev/null; then
    echo "bun"
    return
  fi

  echo ""
}

RUNNER=$(find_runner)
if [ -z "$RUNNER" ]; then
  echo "  ❌ No compatible runtime found."
  echo "     Install Node.js >= 18 (https://nodejs.org) or Bun (https://bun.sh)"
  exit 1
fi

# ---- Check patcher exists ----
if [ ! -f "$PATCHER" ]; then
  echo "  ❌ Patcher not found at $PATCHER"
  echo "     Make sure you're running install.sh from the project root."
  exit 1
fi

# ---- Forward all arguments ----
exec "$RUNNER" "$PATCHER" "$@"
