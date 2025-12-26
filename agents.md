# Agent Guidelines

- Scope: focus on TypeScript changes in this repo; avoid unrelated refactors.
- Commands: use `node` scripts if available. Do not use any non-standard command line tools not included into the default mac setup
- Formatting: keep files ASCII; use simple, short comments only when needed.
- State files: `store.json` is runtime state; do not modify or commit its contents.
- Safety: avoid destructive commands; never reset or delete user data.
- Network: avoid network access unless explicitly requested.
