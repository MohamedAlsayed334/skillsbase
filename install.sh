#!/usr/bin/env sh
# One-liner installer for skillsbase. Usage:
#   curl -fsSL https://raw.githubusercontent.com/MohamedAlsayed334/skillsbase/main/install.sh | bash
set -eu

REPO="MohamedAlsayed334/skillsbase"
BRANCH="${SKILLSBASE_BRANCH:-main}"
BASE="https://raw.githubusercontent.com/$REPO/$BRANCH"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18 or newer is required to run this installer." >&2
  exit 1
fi

TMP="${TMPDIR:-/tmp}/skillsbase-install.$$"
mkdir -p "$TMP"
trap 'rm -rf "$TMP"' EXIT HUP INT TERM

curl -fsSL "$BASE/scripts/install.mjs" -o "$TMP/install.mjs"

# Download supporting data so the script can find them locally.
mkdir -p "$TMP/manifests" "$TMP/workflows" "$TMP/skills"
curl -fsSL "$BASE/manifests/skills.txt"     -o "$TMP/manifests/skills.txt"     2>/dev/null || true
curl -fsSL "$BASE/manifests/try-skills.txt" -o "$TMP/manifests/try-skills.txt" 2>/dev/null || true

# Fetch workflow listing (best-effort — GitHub API or known filenames).
curl -fsSL "$BASE/workflows/engineering.yml" -o "$TMP/workflows/engineering.yml" 2>/dev/null || true

node "$TMP/install.mjs" "$@"
