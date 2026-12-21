#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
WEB_DIR="$ROOT_DIR/web"
ANDROID_DIR="$ROOT_DIR/android"
ASSETS_WWW="$ANDROID_DIR/app/src/main/assets/www"
KEYSTORE_DIR="$ANDROID_DIR/keystore"
KEYSTORE_FILE="$KEYSTORE_DIR/astroweaver-release.jks"
DIST_DIR="$ROOT_DIR/dist-android"

echo "==> Syncing web game assets into Android assets/www..."
rm -rf "$ASSETS_WWW"
mkdir -p "$ASSETS_WWW"
cp -R "$WEB_DIR/." "$ASSETS_WWW/"

if [ ! -f "$KEYSTORE_FILE" ]; then
  echo "==> Generating release signing keystore..."
  mkdir -p "$KEYSTORE_DIR"
  keytool -genkeypair -v \
    -keystore "$KEYSTORE_FILE" \
    -alias astroweaver \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass "${ASTRO_KEYSTORE_PASS:-astroweaver2026}" \
    -keypass "${ASTRO_KEY_PASS:-astroweaver2026}" \
    -dname "CN=Astroweaver, OU=Games, O=HoshiTsunagi, L=Tokyo, ST=Tokyo, C=JP"
fi

echo "==> Building Android Debug and Release APKs with Gradle..."
(
  cd "$ANDROID_DIR"
  gradle --no-daemon assembleDebug assembleRelease
)

mkdir -p "$DIST_DIR"
cp "$ANDROID_DIR/app/build/outputs/apk/debug/app-debug.apk" "$DIST_DIR/astroweaver-debug.apk"
cp "$ANDROID_DIR/app/build/outputs/apk/release/app-release.apk" "$DIST_DIR/astroweaver-release.apk"

echo "==> Verifying APK signatures and metadata..."
APKSIGNER="/opt/android-sdk/build-tools/35.0.0/apksigner"
AAPT2="/opt/android-sdk/build-tools/35.0.0/aapt2"

"$APKSIGNER" verify --verbose "$DIST_DIR/astroweaver-debug.apk"
"$APKSIGNER" verify --verbose "$DIST_DIR/astroweaver-release.apk"
"$AAPT2" dump badging "$DIST_DIR/astroweaver-release.apk" | grep -E "package:|application-label|sdkVersion|targetSdkVersion"

echo "==> Built APKs:"
ls -lh "$DIST_DIR/"
