This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This app is part of a pnpm monorepo (see the root `AGENTS.md`). Use pnpm only — never `npx`, npm, yarn, or bun. Run these from `apps/mobile/`:

```bash
pnpm expo install <package>  # ALWAYS use instead of `pnpm add` — resolves SDK-compatible versions
pnpm expo start              # start the dev server
pnpm lint                    # lint (ESLint, antfu config)
pnpm lint:fix                # auto-fix lint/format issues
pnpm typecheck               # generate Expo Router types, then tsc --noEmit
pnpm check                   # typecheck + lint
pnpm dlx expo-doctor         # diagnose dependency and config issues
pnpm expo install --fix      # fix incompatible package versions
```

Run `pnpm check` before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Talking to the server

- `src/lib/trpc.tsx`: `ApiProvider` (React Query + tRPC) and `useTRPC`. `httpBatchLink` to `${EXPO_PUBLIC_API_URL}/api/trpc` with `superjson`, an `x-app-version` header, and the session `Cookie` from `authClient.getCookie()` with `credentials: "omit"` (React Native has no cookie jar).
- `src/lib/auth-client.ts`: better-auth Expo client; the session cookie lives in SecureStore. `src/lib/auth.tsx`: `useAuth` wraps `authClient.useSession()`. Sign-out and `deleteAccount` clear the query cache; `deleteAccount` returns `"needs_sign_in"` when the session is older than a day (Profile then re-runs Google sign-in and retries). It takes the ID of the user who asked and returns `"different_user"`, deleting nothing, if the current session belongs to someone else.
- Import only types from `@sneeva/api` (`AppRouter`, `RouterOutputs`); runtime schemas come from `@sneeva/validators`. ESLint enforces this.
- Install `@trpc/*`, `@tanstack/react-query`, `superjson` and better-auth packages with `catalog:` (`pnpm add`), not `expo install`: they must match the server's versions. Use `expo install` for Expo SDK packages.
- `src/lib/env.ts` validates `EXPO_PUBLIC_API_URL` with plain Zod (not t3-env). Each developer sets it in `apps/mobile/.env.local`. The value is inlined at bundle time: restart Metro with `--clear` after changing it. It must be the same origin as the server's `BETTER_AUTH_URL` (see `packages/auth/AGENTS.md`).
- Opening the dev client from the CLI: the build registers `sneeva://` (not `exp+sneeva://`), so open `sneeva://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081`.

## Assessment screens

- The server owns the flow (`assessment.*` procedures). Screens render the `step` the server returns and never branch on answers themselves. Types come from `RouterOutputs` via `src/features/assessment/types.ts`.
- Region shapes and front/back placement live in the app (`body-figure.tsx`); names and availability come from `assessment.regions`.
- `src/features/assessment/answer.ts` holds UI-only helpers (multi choice toggling with `exclusive` options, an `isKnownQuestionType` check). A question type the app doesn't know shows `UpdateAppState`, never a crash.
- Question screen: `assessment.get` once (the first unanswered question, used for Resume), then each `answer`/`back` response replaces what's shown. `CONFLICT` means the screen is out of date: refetch `get`. A finished assessment `replace`s to `assessment/[id]/result`, which can't go back into the questions.
- Result screen order: follow-ups, exercises, reading, insights, when to get help, answers. Modules with a `body` open `assessment/[id]/module/[slug]`. The result's Android back handler is focus-only, so back from a module returns to the result.
- `exercise-video.tsx` (`expo-video`): muted, looping, mixes with the user's music, keeps clips in the video cache. A module's only clip starts by itself unless Reduce Motion is on; several scroll sideways and wait for a tap. A clip without a `url` shows a "Video coming soon" placeholder. The written steps always stay, so a clip that fails to load never blocks an exercise.
- Every screen has loading and error/retry states (`load-state.tsx`); submit buttons are disabled while saving. Invalidate `assessment.list` after `start` and after answers so Home stays current (Home also refetches on focus).

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `pnpm expo run:ios|android` locally, or `pnpm dlx eas-cli@latest build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## UI and design work

Before changing any screen, component, style, or navigation:

1. Load the matching skills before writing code:

| Task | Skills |
|---|---|
| New screen or feature | `mobile-taste` |
| Change one existing screen | `mobile-redesign-screen` |
| Change the whole app | `mobile-redesign-app` |
| Navigation or routes | `mobile-nav-plan`, `expo-router` |
| Tokens, theme, shared components | `mobile-design-system`, `expo-design-system` |
| Apple conventions (layout, type, color, controls) | the matching `hig-*` skill |
| Native controls, sheets, pickers | `expo-ui`, `expo-native-ui` |
| Design review or audit | `mobile-design-review` |

2. Before finishing: run `pnpm check`, and run the grep checklist in `.agents/skills/_shared/references/tells.md` on the files you changed.
