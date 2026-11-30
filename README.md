# skillsbase

Your portable skill collection for coding agents — install custom skills, curated sources, workflow bundles, and experimental skills on any machine with one interactive command.

## Quick start

```sh
npx skillsbase
```

Or without npm:

```sh
curl -fsSL https://raw.githubusercontent.com/MohamedAlsayed334/skillsbase/main/install.sh | bash
```

## What it does

Running `npx skillsbase` opens an interactive menu with four choices:

| Option | What it installs | Source |
|---|---|---|
| **My custom skills** | Skills you wrote yourself | `skills/` folder |
| **Curated collections** | Skill sources you use everywhere | `manifests/skills.txt` |
| **Workflow bundles** | Preset combos — one click, many skills | `workflows/*.yml` |
| **Try experimental skills** | Candidates you're evaluating | `manifests/try-skills.txt` |

Each option lets you:
1. **Pick what** to install (checkbox)
2. **Pick which agents** to install to (auto-detects what's on your machine)
3. **Pick scope** — global (`~/.agents/skills`) or local (current project)

## Layout

| Path | Purpose |
|---|---|
| `skills/` | Your skills, one folder per `SKILL.md` |
| `manifests/skills.txt` | Curated sources installed on every machine |
| `manifests/try-skills.txt` | Candidates, shown under "Try experimental skills" |
| `workflows/` | Preset bundles — YAML files listing source groups |
| `snippets/` | Copy-paste blocks for a project's `AGENTS.md` |
| `scripts/install.mjs` | Interactive installer (Node 18+, no dependencies) |
| `scripts/publish.sh` | Publishes to npm |
| `install.sh` | `curl | bash` entry point |
| `docs/` | Publishing and CI documentation |

## CLI options

```sh
npx skillsbase                  # Interactive menu (default)
npx skillsbase --dry-run        # Preview commands without running
npx skillsbase --list           # Show all entries across manifests, skills, workflows
npx skillsbase --offline        # Use local manifests instead of fetching from GitHub
npx skillsbase --version        # Show version
npx skillsbase --help           # Show help
```

You can also run directly from GitHub without publishing:

```sh
npx github:MohamedAlsayed334/skillsbase
```

## Manifests

One source per line in `manifests/skills.txt`:

```text
owner/repo                    # all skills in the repo
owner/repo # skill1,skill2   # only these skills
```

In `manifests/try-skills.txt`, `cmd:` lines are shell commands for tools that aren't skill packages:

```text
cmd: npx --yes some-tool@latest
```

Once a candidate proves useful, move its line into `skills.txt`.

## Workflow bundles

Create a YAML file in `workflows/` to define a preset bundle:

```yaml
name: Engineering Workflow
description: Full engineering setup with delegation and core skills.
sources:
  - mattpocock/skills
  - amElnagdy/delegate-skills
  - MohamedAlsayed334/skillsbase
```

The interactive menu shows all bundles and installs every source in the selected one.

## Publishing

```sh
export NPM_TOKEN="npm_..."   # Granular Access Token from npmjs.com
sh scripts/publish.sh
```

See [docs/ci-publish.md](docs/ci-publish.md) for setting up automated CI publishing.
