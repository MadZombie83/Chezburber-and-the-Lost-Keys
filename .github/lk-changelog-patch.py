#!/usr/bin/env python3
import os
import subprocess
import sys
from pathlib import Path

EDITS = [
    (
        "CHANGELOG.md",
        "- Added checks for the option values in `check.cjs`, for choosing, saving, reloading and displaying 24 WPM in a real browser in `browser-check.cjs`, and for the same choice in the packaged app in `desktop/app-check.cjs`.\n- This fixes the source. The 12.5.0 release packages still contain the old HTML until a new build replaces them.",
        "- Added checks for the option values in `check.cjs`, for choosing, saving, reloading and displaying 24 WPM in a real browser in `browser-check.cjs`, and for the same choice in the packaged app in `desktop/app-check.cjs`. The new `--legacy-pace` option skips the pace check only for the public 12.4.0 zip, which stays unchanged; all 12.5.0 package checks still require the fix.\n- Workflow run `51505780756` passed on `windows-2022` and `windows-2025` for the public 12.4.0 zip, on `windows-2025` for the new setup, MSI and zip (portable zip app check with the pace check, MSI and setup install/rollback/uninstall checks, and the forced restore-failure check), on `ubuntu-24.04` for the AppImage, Flatpak bundle, Debian package and Chromebook zip, and on `macos-15-intel` for the universal DMG and zip.\n- The publish job replaced all nine 12.5.0 files and `SHA256SUMS.txt` on 2026-12-24 and updated the release notes. Its checksums match the published files: setup `d5b3bdf71dd960f5b0014f344810a9f7466f32c8f89b2b658be48c201be99f5f`, MSI `ce80cd6f71ac71138bd1b27ef5247a01f431f4da72ed5dbf751326f674c43d9b`, Windows zip `3fcaa902dc319d57f1fbd3a1c0ddb6263d3c557bec323528ff9ad9ed874af6e5`, AppImage `22651e3b17fd8028f28461e3e0dd83569cd4c8dec81b8bdf1578ed6e411e416f`, Flatpak `b925af94743c32186b2fa43de78659bffd78d9dc0ae61790bb2de81c1f5ad67e`, Debian package `91acd9b2f24a5afc0ae11baacfafabcb13adb9b86f3b6603ec68c7bf108c881d`, Chromebook zip `1b9bd00863f393fa091ecc339493b48046af3e07a90cb268ec081c963ec464e3`, macOS DMG `8b5a642e6fbc7747463ec698d598ccbc79a870248e192976c9f3e9d419237085`, macOS zip `c29bb9332dd2fa5df96fbd13b28b6e62b135aa6832ef98cd97e6d51ed93c98f4`. `SHA256SUMS.txt` has SHA-256 `8fdf1a4ef6677f85d785e2f7c8f31efad85c7b8bc21b497470d46819338df49e`. The Windows zip and Chromebook zip were downloaded and checked directly: both match `SHA256SUMS.txt`, and the Windows `app.asar` HTML matches the fixed build after newline normalization. Release 12.4.0 stays unchanged.",
    ),
    (
        "CHANGELOG.md",
        "- Final check and release on 2026-12-23: workflow run `51447355905` passed",
        "- Earlier check and release (superseded on 2026-12-24 by the rebuilt packages above; the files and hashes below were replaced): workflow run `51447355905` passed",
    ),
]

COMMIT_MESSAGE = """Record the rebuilt 12.5.0 packages and checksums

Update the changelog with workflow run 51505780756, the new SHA-256
checksums of all nine packages and SHA256SUMS.txt, and mark the earlier
2026-12-23 package checks as superseded. Release 12.4.0 stays unchanged.

🤖 Generated with Freebuff
Co-Authored-By: Freebuff <noreply@freebuff.com>"""


def apply(root):
    touched = set()
    for rel, old, new in EDITS:
        path = root / rel
        text = path.read_text(encoding="utf-8")
        count = text.count(old)
        if count != 1:
            raise SystemExit(f"Expected one match in {rel}, found {count}")
        with path.open("w", encoding="utf-8", newline="") as handle:
            handle.write(text.replace(old, new, 1))
        touched.add(rel)
    print("Patched:", ", ".join(sorted(touched)))


def git(root, *args):
    subprocess.run(["git", *args], cwd=root, check=True)


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    apply(root)
    if os.environ.get("GITHUB_ACTIONS") == "true":
        git(root, "config", "user.name", "github-actions[bot]")
        git(root, "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
        git(root, "add", "-A")
        git(root, "commit", "-m", COMMIT_MESSAGE)
        git(root, "push", "origin", "HEAD:main")


if __name__ == "__main__":
    main()
