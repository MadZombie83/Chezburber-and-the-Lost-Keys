#!/usr/bin/env python3
"""Pack the standalone game and Chromebook notes into a zip for ChromeOS."""
from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "desktop" / "package.json").read_text(encoding="utf-8"))["version"]
html = root / "LostKeys.html"
if not html.is_file():
    raise SystemExit("LostKeys.html is missing. Run: python3 build.py")
out_dir = root / "desktop" / "dist"
out_dir.mkdir(parents=True, exist_ok=True)
out = out_dir / f"Chezburber-and-the-Lost-Keys-{version}-chromebook.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as bundle:
    bundle.write(html, "LostKeys.html")
    bundle.write(root / "desktop" / "chromebook" / "README.txt", "README.txt")
    bundle.write(root / "LICENSE.txt", "LICENSE.txt")
print(f"Chromebook package written to {out}")
