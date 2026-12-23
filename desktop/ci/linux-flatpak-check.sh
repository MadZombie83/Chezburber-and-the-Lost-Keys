set -euo pipefail
flatpak --user install -y --noninteractive --bundle desktop/dist/*-linux-x86_64.flatpak
rm -rf "$HOME/.var/app/com.chezburber.lostkeys"
if [ -z "${XDG_RUNTIME_DIR:-}" ] || [ ! -d "$XDG_RUNTIME_DIR" ]; then
  export XDG_RUNTIME_DIR="${RUNNER_TEMP:-/tmp}/lk-xdg-runtime"
  mkdir -p -m 700 "$XDG_RUNTIME_DIR"
fi
cat > "$RUNNER_TEMP/chezburber-flatpak" <<'EOF'
#!/bin/sh
exec flatpak run com.chezburber.lostkeys "$@"
EOF
chmod +x "$RUNNER_TEMP/chezburber-flatpak"
if [ -z "${DBUS_SESSION_BUS_ADDRESS:-}" ] || [ "${CI:-}" = "true" ]; then
  dbus-run-session -- node desktop/app-check.cjs "$RUNNER_TEMP/chezburber-flatpak"
else
  node desktop/app-check.cjs "$RUNNER_TEMP/chezburber-flatpak"
fi
