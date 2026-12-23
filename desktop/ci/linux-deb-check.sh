set -euo pipefail
deb=$(ls desktop/dist/*-linux-amd64.deb)
dpkg-deb --info "$deb"
root="$RUNNER_TEMP/lk-deb"
rm -rf "$root"
dpkg-deb -x "$deb" "$root"
exe=$(find "$root" -type f -name chezburber -perm -u+x | head -1)
if [ -z "$exe" ]; then echo 'chezburber executable not found in the deb' >&2; exit 1; fi
# The unpacked deb has no postinst AppArmor profile, so use the no-sandbox switch for this check only.
wrapper="$RUNNER_TEMP/chezburber-deb-wrapper"
printf '#!/bin/sh\nexec "%s" --no-sandbox "$@"\n' "$exe" > "$wrapper"
chmod +x "$wrapper"
node desktop/app-check.cjs "$wrapper"
