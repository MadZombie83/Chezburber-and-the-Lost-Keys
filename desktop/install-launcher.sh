#!/bin/sh
# Install or remove an app-menu launcher for the built desktop game.
# Usage: bash install-launcher.sh              install the launcher
#        bash install-launcher.sh --uninstall  remove the launcher
set -eu

here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
data="${XDG_DATA_HOME:-$HOME/.local/share}"
apps="$data/applications"
icons="$data/icons/hicolor/512x512/apps"
entry="$apps/chezburber.desktop"
icon="$icons/chezburber.png"
id="chezburber"

refresh() {
  command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$apps" >/dev/null 2>&1 || true
  command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -f -t "$data/icons/hicolor" >/dev/null 2>&1 || true
}

if [ "${1:-}" = "--uninstall" ]; then
  # Remove only files that belong to this game.
  if [ -f "$entry" ] && grep -q "chezburber" "$entry" 2>/dev/null; then
    rm -f "$entry"
    echo "Removed $entry"
  fi
  if [ -f "$icon" ] && cmp -s "$icon" "$here/assets/icon.png" 2>/dev/null; then
    rm -f "$icon"
    echo "Removed $icon"
  fi
  refresh
  echo "Launcher removed."
  exit 0
fi

if [ $# -gt 0 ]; then
  echo "Usage: $0 [--uninstall]" >&2
  exit 2
fi

# Prefer the unpacked build. Use the newest AppImage if the unpacked build is missing.
if [ -x "$here/dist/linux-unpacked/chezburber" ]; then
  target="$here/dist/linux-unpacked/chezburber"
else
  target=""
  for candidate in "$here"/dist/*.AppImage; do
    if [ -x "$candidate" ]; then
      target="$candidate"
      break
    fi
  done
  if [ -z "$target" ]; then
    echo "No built game found in $here/dist." >&2
    echo "Build it first:  cd desktop && npm install && npm run dist" >&2
    exit 1
  fi
fi

src_icon="$here/assets/icon.png"
if [ ! -f "$src_icon" ]; then
  echo "Missing icon file: $src_icon" >&2
  exit 1
fi

mkdir -p "$apps" "$icons"
cp "$src_icon" "$icon"

# Quote the program path for the desktop entry format.
exec_path=$(printf '%s' "$target" | sed 's/\\/\\\\/g; s/"/\\"/g')

cat > "$entry" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=Chezburber and the Lost Keys
Comment=Typing adventure game
Exec="$exec_path"
Icon=$id
Terminal=false
Categories=Game;
StartupNotify=true
StartupWMClass=chezburber
EOF

chmod 644 "$entry" "$icon"
refresh
echo "Launcher installed: $entry"
echo "It starts: $target"
echo "Look for 'Chezburber and the Lost Keys' in your app menu."
echo "If it does not show up at once, log out and back in, or start it once from your app menu after it refreshes."
