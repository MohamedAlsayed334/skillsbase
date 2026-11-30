# Commit Message Conventions

Copy everything below this line into your project's `AGENTS.md`.

---

## Git Commits messages

Follow Conventional Commits:: `<type>(<optional scope>): <summary>` — e.g. `feat(auth): add password reset flow`
- Allowed types:  
  - `feat` — new feature
  - `fix` — bug fix
  - `refactor` — code change that is neither feat nor fix
  - `docs` — documentation only
  - `test` — adding or fixing tests
  - `chore` — tooling, config, dependencies, housekeeping
  - `perf` — performance improvement
  - `style` — formatting, whitespace, no logic change
  - `build` — build system or dependency changes
  - `ci` — CI/CD configuration changes
  - `revert` — revert of a previous commit
- Scope: short lowercase noun for the affected area (`api`, `ui`, `db`, `auth`...). Omit if hard to name.
- Summary line: imperative mood ("add", not "added"), lowercase start, no trailing period, max ~72 chars.
- Body (optional, separated by a blank line): what and why, not how. Wrap at ~72 chars.
- Breaking changes: add `!` after type (e.g. `feat!:` change public API response shape) and a `BREAKING CHANGE:` footer describing the migration.
- Reference issues in the footer/trailer when applicable: `Closes #42`, `Refs #17`.
- Never commit secrets, generated files, or unrelated changes in the same commit.
- One logical change per commit — don't mix unrelated refactors into a feature commit.
