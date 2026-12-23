set -euo pipefail
dmg=$(ls desktop/dist/*-mac-universal.dmg)
zip=$(ls desktop/dist/*-mac-universal.zip)
mount="$(mktemp -d)"
hdiutil attach "$dmg" -nobrowse -readonly -mountpoint "$mount"
app=$(find "$mount" -maxdepth 1 -name '*.app' -type d | head -1)
if [ -z "$app" ]; then hdiutil detach "$mount" -quiet; echo 'The app bundle was not found in the DMG.' >&2; exit 1; fi
exe="$app/Contents/MacOS/Chezburber and the Lost Keys"
if [ ! -x "$exe" ]; then hdiutil detach "$mount" -quiet; echo "The macOS executable was not found: $exe" >&2; exit 1; fi
node desktop/app-check.cjs "$exe"
hdiutil detach "$mount" -quiet
rm -rf "$mount"
dest="$RUNNER_TEMP/lk-mac-zip"
rm -rf "$dest"
mkdir -p "$dest"
unzip -q "$zip" -d "$dest"
app2=$(find "$dest" -maxdepth 3 -name '*.app' -type d | head -1)
if [ -z "$app2" ]; then echo 'The app bundle was not found in the zip.' >&2; exit 1; fi
exe2="$app2/Contents/MacOS/Chezburber and the Lost Keys"
if [ ! -x "$exe2" ]; then echo "The macOS executable was not found in the zip: $exe2" >&2; exit 1; fi
node desktop/app-check.cjs "$exe2"
