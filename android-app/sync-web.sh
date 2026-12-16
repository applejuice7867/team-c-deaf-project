#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WWW_DIR="$SCRIPT_DIR/app/src/main/assets/www"

rm -rf "$WWW_DIR"
mkdir -p "$WWW_DIR/images"

for f in index.html transport.html mtr.html bus.html minibus.html stt.html settings.html login.html style.css prefs.js hk-transit-api.js script.js firebase.js manifest.json; do
  if [ -f "$ROOT_DIR/$f" ]; then
    cp "$ROOT_DIR/$f" "$WWW_DIR/$f"
  fi
done

for img in logo.png icon-192.png icon-512.png; do
  if [ -f "$ROOT_DIR/images/$img" ]; then
    cp "$ROOT_DIR/images/$img" "$WWW_DIR/images/$img"
  fi
done

echo "Synced web assets into $WWW_DIR"
