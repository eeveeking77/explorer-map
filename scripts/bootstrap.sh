#!/usr/bin/env bash
# One-time setup. Installs every package at the version that matches the
# project's Expo SDK, so we never hand-pin native module versions.
#
# Run from the repo root:  npm run bootstrap
# Then commit the updated package.json and package-lock.json.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "→ Installing Expo"
npm install

echo "→ Installing app dependencies (versions chosen by Expo for this SDK)"
npx expo install \
  react react-native \
  expo-router expo-dev-client expo-constants expo-linking expo-status-bar expo-system-ui \
  expo-media-library expo-location \
  react-native-maps \
  react-native-safe-area-context react-native-screens \
  @expo/vector-icons \
  @react-native-async-storage/async-storage \
  @supabase/supabase-js react-native-url-polyfill

echo "→ Installing dev tools"
npx expo install typescript @types/react -- --save-dev
npm install --save-dev tsx @types/node

echo "→ Aligning versions"
npx expo install --fix

echo
echo "Done. Next:"
echo "  cp .env.example .env    # optional: Supabase + Google Maps keys"
echo "  npm run test:core       # core logic tests"
echo "  npm run ios             # build the dev client and open the iOS Simulator"
