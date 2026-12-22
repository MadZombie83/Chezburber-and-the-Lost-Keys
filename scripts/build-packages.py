#!/usr/bin/env python3
"""Build Chezburber and the Lost Keys with this computer's existing tools."""
from pathlib import Path
import argparse
import json
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
desktop = root / "desktop"
version = json.loads((desktop / "package.json").read_text(encoding="utf-8"))["version"]


def run(command, cwd):
    print("+", " ".join(str(part) for part in command))
    subprocess.run(command, cwd=cwd, check=True)


parser = argparse.ArgumentParser(
    description="Build the standalone game and optional desktop packages."
)
parser.add_argument(
    "--target",
    choices=["html", "linux", "win", "all"],
    default="all",
    help="html builds only LostKeys.html; linux builds the AppImage; win builds the Windows zip; all builds both (default).",
)
args = parser.parse_args()

run([sys.executable, str(root / "build.py")], cwd=root)
if args.target == "html":
    sys.exit(0)

if not (desktop / "node_modules").is_dir():
    sys.exit("Desktop dependencies are not installed. Run: cd desktop && npm install")

script = {"linux": "dist", "win": "dist:win", "all": "dist:all"}[args.target]
run(["npm", "run", script], cwd=desktop)

out = root / "release" / version
out.mkdir(parents=True, exist_ok=True)
patterns = {
    "linux": ["*.AppImage"],
    "win": ["*-win-*.zip"],
    "all": ["*.AppImage", "*-win-*.zip"],
}[args.target]
copied = 0
for pattern in patterns:
    for package in sorted((desktop / "dist").glob(pattern)):
        if package.is_file():
            shutil.copy2(package, out / package.name)
            copied += 1
if copied == 0:
    sys.exit(f"No packages found in {desktop / 'dist'} for target {args.target}.")
print(f"Packages copied to {out} ({copied} files).")
