# CI Auto-Publish Setup

How to set up GitHub Actions to automatically publish `skillsbase` to npm when you push a version tag.

## Prerequisites

1. A **Granular Access Token** from [npmjs.com](https://www.npmjs.com/settings/~/tokens):
   - Go to **Access Tokens** → **Generate New Token** → **Granular Access Token**
   - Set permission to **Read and Write** for the `skillsbase` package
   - Copy the token (starts with `npm_`)

2. Add the token as a **GitHub repository secret**:
   - Go to your repo → **Settings** → **Secrets and variables** → **Actions**
   - Click **New repository secret**
   - Name: `NPM_TOKEN`
   - Value: paste your token

## Workflow file

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to npm
on:
  push:
    tags:
      - 'v*'

permissions:
  contents: read

jobs:
  publish:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          registry-url: 'https://registry.npmjs.org'

      - run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## How to publish

1. Bump the version in `package.json`:
   ```sh
   npm version patch   # or minor, or major
   ```

2. Push the tag:
   ```sh
   git push origin main --tags
   ```

3. The workflow triggers on the `v*` tag and publishes automatically.

## Version convention

- `0.x.y` — pre-stable, breaking changes expected
- `1.0.0` — first stable release
- Bump `patch` for fixes, `minor` for new skills/features, `major` for breaking changes

## Manual fallback

If CI is down or you need to publish manually:

```sh
export NPM_TOKEN="npm_..."
sh scripts/publish.sh
```
