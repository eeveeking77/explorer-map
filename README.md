# Explorer Map

A personal map that learns where you've been in NYC and helps you discover somewhere new.

**Status: Milestones 1–3** (app shell, native map, photo import). The full product spec is in [`docs/SPEC.md`](docs/SPEC.md).

| Done | Next |
| --- | --- |
| Expo dev-client app, tabs (Map / Discover / Profile), design system | M4 Preference cards + constraints |
| Native map: Apple MapKit on iOS, Google Maps on Android, behind one `PersonalMap` component | M5 NYC candidate dataset |
| On-device photo metadata scan (location + time only, no pixels) | M6 Deterministic scoring, top 3 picks |
| NYC filtering, place clustering, visit detection with confidence | M7 Compare cards |
| Personal map: visited areas, places, summary, current location | M8 Background tracking |
| Supabase schema with RLS, opt-in visit backup, delete-everything | M9 Feedback loop |

## Run it on your Mac

You need **Node 22.13+** (or 24.3+) and **Xcode** with an iOS Simulator. For Android, Android Studio plus an emulator.

```bash
git clone https://github.com/eeveeking77/explorer-map.git
cd explorer-map
npm run bootstrap     # installs every package at the version that matches Expo SDK 58
npm run test:core     # 40 unit tests for the core logic, no simulator needed
npm run ios           # builds the dev client and opens it in the iOS Simulator
```

After `bootstrap`, commit the updated `package.json` and `package-lock.json`.

Later runs only need `npm start` (the dev client is already installed). Rebuild with `npm run ios` when you add a native package or change `app.config.ts`.

### Trying the photo import

- **Simulator:** it has no NYC photos. On the import screen, tap **Use sample NYC photos (dev)** to load a realistic fake library (DUMBO, Brooklyn Heights, West Village, Greenpoint, …). Or drag geotagged photos from your Mac onto the Simulator window, then use **Import photos**.
- **Your iPhone (the real test):** plug it in and run `npx expo run:ios --device`. Xcode will ask you to pick a signing team; a free Apple ID works for personal builds.

### Optional keys (`cp .env.example .env`)

- `GOOGLE_MAPS_ANDROID_API_KEY` — Android only. iOS uses Apple Maps and needs no key.
- `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — for cloud backup. Create a Supabase project, run `supabase/migrations/20261201000000_init.sql` in its SQL editor, and turn on **Auth → Providers → Anonymous sign-ins**. Without these, the app works fully offline and the backup switch is disabled.

## How it works

```
Photo library ──(expo-media-library, on device)──▶ PhotoLocation[]  (id, lat, lng, time)
      │
      ▼  src/core/photos/pipeline.ts  (pure TypeScript, unit-tested)
  drop junk coordinates → keep NYC only → label neighborhoods
      ├─▶ clusterPhotos()      places: 200 m leader clustering on a spatial grid
      └─▶ detectPhotoVisits()  visits: time-ordered, split on >500 m or >90 min gap, with confidence
      │
      ▼
 AsyncStorage (local-first)  ──opt-in──▶  Supabase `visits` (rounded to ~11 m, RLS)
      │
      ▼
 PersonalMap  (react-native-maps → MapKit / Google Maps)
```

- **Map abstraction:** `src/map/PersonalMap.tsx` is the only file that imports the map SDK. Screens hand it provider-neutral view models (`src/core/map/viewModels.ts`) and move the camera through a `PersonalMapHandle` (`centerOnLocation`, `fitToPoints`).
- **Photo abstraction:** `src/photos/PhotoMetadataSource.ts` is an interface. If scanning large libraries is too slow, a custom native module can implement the same interface.
- **NYC detection** is deliberately approximate: a bounding box, a Hudson River line to exclude New Jersey, and nearest-neighborhood matching against ~155 neighborhood centers. Swap in NYC's official neighborhood polygons when precision matters.
- **Tunables** (radii, gaps) live in `src/core/config.ts`.

## Privacy

Photos never leave the phone; only their location and date are read. Everything is stored on the device unless the user turns on cloud backup, which uploads derived visits only. Profile → **Delete all my data** wipes local and cloud data.

## Not yet verified on a device

This code was written and its core logic tested in a cloud environment without Xcode, so the native parts haven't been compiled yet. On the first `npm run ios`, expect possibly small fixes around:

- `expo-media-library` call signatures (`requestPermissionsAsync`, `getAssetInfoAsync`) if SDK 58 changed them
- the `react-native-maps` config plugin options in `app.config.ts`
- `npm run typecheck` against the real React Native types

Large libraries: the scan reads metadata one photo at a time (12 in parallel), so ~10k photos can take a minute or more. Progress is shown, and the scan can be cancelled.
