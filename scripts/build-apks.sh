#!/usr/bin/env bash
# Build release APKs into apks/, one per app variant.
#   npm run apk                    all 6 apps
#   npm run apk -- jee-hi neet-en  only these apps
# Regenerates android/ for each app; it is left on the last one built.
set -euo pipefail
cd "$(dirname "$0")/.."

ALL="neet-en neet-gu neet-hi jee-en jee-gu jee-hi"
[ $# -gt 0 ] || set -- $ALL
for v in "$@"; do
  case " $ALL " in
    *" $v "*) ;;
    *) echo "Unknown app \"$v\". Expected: $ALL" >&2; exit 1 ;;
  esac
done

export NODE_ENV=production
mkdir -p apks
for v in "$@"; do
  echo "==> Building $v"
  export APP_VARIANT="$v" # also overrides the value in .env
  rm -f "apks/$v.apk"
  CI=1 npx expo prebuild --platform android --no-install
  # ARM only: covers real phones and Apple Silicon emulators.
  (cd android && ./gradlew app:assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a)
  cp android/app/build/outputs/apk/release/app-release.apk "apks/$v.apk"
done
ls -lh apks
