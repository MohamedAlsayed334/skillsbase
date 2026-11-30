#!/usr/bin/env sh
# Publish the CLI so `npx skillsbase` works everywhere.
#
# Auth: set NPM_TOKEN in your environment (Granular Access Token from npmjs.com).
#   export NPM_TOKEN="npm_..."
#
# Or log in interactively with `npm login` before running this script.
set -eu

cd "$(dirname "$0")/.."

# If NPM_TOKEN is set, write a project-level .npmrc (git-ignored).
if [ -n "${NPM_TOKEN:-}" ]; then
  echo "//registry.npmjs.org/:_authToken=\${NPM_TOKEN}" > .npmrc
  echo "Using NPM_TOKEN for authentication."
elif ! npm whoami >/dev/null 2>&1; then
  echo "Not logged in and NPM_TOKEN is not set."
  echo ""
  echo "Option 1: export NPM_TOKEN=\"npm_...\" (Granular Access Token from npmjs.com)"
  echo "Option 2: npm login"
  echo ""
  printf 'Run npm login now? [y/N] '
  read -r answer
  case "$answer" in
    [yY]*) npm login ;;
    *) echo "Aborted."; exit 1 ;;
  esac
fi

echo "Publishing to npm..."
npm publish --access public

# Clean up project .npmrc if we created one.
if [ -n "${NPM_TOKEN:-}" ] && [ -f .npmrc ]; then
  rm -f .npmrc
fi

echo ""
echo "Done. Try it with: npx skillsbase"
