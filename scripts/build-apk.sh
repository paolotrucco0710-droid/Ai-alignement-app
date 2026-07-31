#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> ALIGN — build APK release"
echo ""

if [[ ! -f "config.ts" ]]; then
  echo "Errore: manca config.ts"
  exit 1
fi

if grep -q "YOUR_OPENROUTER_API_KEY_HERE" config.ts; then
  echo "Avviso: in config.ts c'è ancora YOUR_OPENROUTER_API_KEY_HERE"
  echo "Puoi comunque compilare e inserire la chiave dall'app (Impostazioni)."
  echo ""
fi

if ! command -v java >/dev/null 2>&1; then
  echo "Errore: Java non trovato. Installa JDK 17+."
  exit 1
fi

export ANDROID_HOME="${ANDROID_HOME:-${HOME}/Android/Sdk}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"

if [[ ! -d "$ANDROID_HOME" ]]; then
  echo "Errore: Android SDK non trovato in $ANDROID_HOME"
  echo "Imposta ANDROID_HOME oppure installa Android Studio / commandline-tools."
  exit 1
fi

echo "==> Generazione progetto Android nativo (expo prebuild)"
npx expo prebuild --platform android --clean

echo "==> Compilazione APK release (solo arm64-v8a, ideale per telefono personale)"
cd android
chmod +x gradlew
# Solo arm64: APK più leggero, sufficiente per praticamente tutti i telefoni moderni
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a

APK_PATH="$ROOT_DIR/android/app/build/outputs/apk/release/app-release.apk"
OUT_DIR="$ROOT_DIR/dist"
mkdir -p "$OUT_DIR"
cp "$APK_PATH" "$OUT_DIR/ALIGN.apk"

echo ""
echo "APK pronto:"
echo "  $OUT_DIR/ALIGN.apk"
echo ""
echo "Trasferiscilo sul telefono e installalo (origini sconosciute abilitate)."
