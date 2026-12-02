# Sneeva

## Rules

- Use **pnpm only**. Never use npm, yarn, bun, or `npx`; use `pnpm exec` / `pnpm dlx` instead.
- Run `pnpm install` from the repo root. There is one lockfile (`pnpm-lock.yaml`) and one `pnpm-workspace.yaml`, both at the root. Never create them inside an app.
- Target a single package with `pnpm --filter <name> <command>` (e.g. `pnpm --filter @sneeva/mobile add zod`).
- App-specific instructions live in that app's `AGENTS.md`; read it before working in that app.

## Git

- Run read-only git commands (`status`, `diff`, `log`, `show`) freely.
- Never run git commands that modify the working tree, index, history, or remote (`add`, `commit`, `push`, `reset`, `stash`, …) unless the user explicitly asks.
- Always leave code changes available for the user to review before performing any Git write operations.
