# @sneeva/validators

Zod schemas shared by `@sneeva/api` (procedure inputs) and `apps/mobile` (forms, at runtime).

## Rules

- Depends on `zod` only, and stays platform-neutral: no Node types or APIs. It runs inside the mobile bundle.
- One module per area (`src/greeting.ts`), each listed in `exports` (`@sneeva/validators/greeting`).
- Naming: `fooSchema` for the schema, `FooSchema` for `z.infer<typeof fooSchema>`; both exported from one `export { … }` at the bottom.
- Changing a schema here changes both the server's validation and the app's. Shipped app builds keep the old version, so loosen rules rather than tighten them once a build is out.
- `assessment.ts` also holds `describePain` (the No/Mild/Moderate/Severe pain bands), so the app and the server's result summary label pain the same way. `regionIds` must match the regions the app draws on the body chart.
