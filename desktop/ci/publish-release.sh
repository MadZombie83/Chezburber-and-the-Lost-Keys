set -euo pipefail
if [ "${GITHUB_REF}" != "refs/heads/main" ]; then
  echo "Release publishing must run from main." >&2
  exit 1
fi
cd release-files
ls -l
rm -f SHA256SUMS.txt
shopt -s nullglob
for pattern in '*-win-x64-setup.exe' '*-win-x64.msi' '*-win-x64.zip' '*-linux-x86_64.AppImage' '*-linux-x86_64.flatpak' '*-linux-amd64.deb' '*-chromebook.zip' '*-mac-universal.dmg' '*-mac-universal.zip'; do
  matches=($pattern)
  if [ ${#matches[@]} -eq 0 ]; then
    echo "Missing release file: $pattern" >&2
    exit 1
  fi
done
shopt -u nullglob
find . -maxdepth 1 -type f ! -name 'SHA256SUMS.txt' -printf '%f\n' | sort | while IFS= read -r file; do
  sha256sum "$file"
done > SHA256SUMS.txt
cat SHA256SUMS.txt
sha256sum -c SHA256SUMS.txt
cd ..
if gh release view 12.5.0 --repo "${GITHUB_REPOSITORY}" >/dev/null 2>&1; then
  gh release upload 12.5.0 release-files/* --repo "${GITHUB_REPOSITORY}" --clobber
  gh release edit 12.5.0 --repo "${GITHUB_REPOSITORY}" --notes-file .github/release-notes-12.5.0.md
else
  gh release create 12.5.0 release-files/* \
    --repo "${GITHUB_REPOSITORY}" \
    --target "${GITHUB_SHA}" \
    --title "Chezburber and the Lost Keys 12.5.0" \
    --latest \
    --notes-file .github/release-notes-12.5.0.md
fi
