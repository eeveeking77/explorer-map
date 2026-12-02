# Explorer Map — notes for coding agents

Personal discovery map for NYC. Full product spec: `docs/SPEC.md` (read §3 "Explicitly DO NOT BUILD" before adding features).

## Layout

- `app/` — expo-router screens. Onboarding stack (`onboarding/`) + bottom tabs (`(tabs)/map|discover|profile`).
- `src/core/` — **pure TypeScript, no React Native imports.** Domain types, geo math, NYC data, photo clustering, visit detection, map view models. Everything here must stay unit-testable in Node.
- `src/map/PersonalMap.tsx` — the only file allowed to import `react-native-maps`. Screens pass view models from `src/core/map/viewModels.ts` and drive the camera via `PersonalMapHandle`.
- `src/photos/` — `PhotoMetadataSource` interface + expo-media-library implementation. Reads location/time only; never pixels or URIs.
- `src/location/` — native location wrappers.
- `src/data/AppDataProvider.tsx` — local-first state persisted in AsyncStorage.
- `src/lib/` — Supabase client and opt-in visit backup.
- `src/ui/` — theme tokens + small component set. Use these instead of ad-hoc styles.
- `supabase/migrations/` — SQL schema with RLS.

## Rules

- Recommendation logic must be deterministic and explainable (no ML) — put it in `src/core`.
- Tunable numbers (radii, weights) go in config objects, not inline.
- Privacy: no photo uploads; cloud backup is opt-in; only derived, rounded visits go to Supabase.
- Native package versions are chosen by `npx expo install`, never hand-pinned.

## Commands

- `npm run test:core` — type-check core + run unit tests (Node, no simulator needed).
- `npm run typecheck` — full app type-check (needs `npm run bootstrap` first).
- `npm run ios` / `npm run android` — build dev client and launch.
