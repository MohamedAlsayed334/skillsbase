# Commit Message Conventions

Copy everything below this line into your project's `AGENTS.md`.

---

## Git commits

Use Conventional Commits: `<type>(<optional scope>): <summary>`.

- Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `style`, `build`, `ci`, `revert`.
- Use a short lowercase scope when useful. Write an imperative, lowercase summary (max ~72 characters, no period).
- Optional body: explain what and why. For breaking changes, use `!` and a `BREAKING CHANGE:` footer; reference issues when relevant (`Closes #42`, `Refs #17`).
- Keep each commit to one logical change; don't include secrets, generated files, or unrelated changes.
- Never add co-author or AI-attribution trailers (including `Co-authored-by:` for AI tools) to commits.
