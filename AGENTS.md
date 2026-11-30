# AGENTS.md — skillsbase

Rules for agents working in this repo.

## Layout

- `skills/<name>/SKILL.md` — self-contained skills you wrote.
- `manifests/skills.txt` — sources installed on every machine.
- `manifests/try-skills.txt` — candidates to evaluate.
- `workflows/<name>.yml` — preset bundles that install a named group of sources in one shot.
- `snippets/` — copy-paste text for a project's `AGENTS.md`.
- `scripts/install.mjs` — interactive installer (Node 18+, no dependencies).
- `scripts/publish.sh` — publishes the npm package using a Granular Access Token.
- `install.sh` — root-level entry point for the `curl | bash` one-liner.

## Rules

- Follow `snippets/commit-conventions.md` for commit messages.
- Keep skills self-contained; no references to skills outside this repo.
- Add a new source to `manifests/skills.txt` or `manifests/try-skills.txt` as one line.
- Promote a candidate by moving its line from the try manifest into `skills.txt`.
- Add a new workflow bundle as a `.yml` file in `workflows/`.
- One logical change per commit. Never commit secrets or generated files.
