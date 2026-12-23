#!/usr/bin/env python3
"""Build Chezburber and the Lost Keys with this computer's existing tools."""
from pathlib import Path
import argparse
import hashlib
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
    help="html builds only LostKeys.html; linux builds the AppImage; win builds the Windows setup, MSI and zip; all builds both (default).",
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
targets = {
    "linux": [f"*-{version}-linux-*.AppImage"],
    "win": [f"*-{version}-win-*.zip", f"*-{version}-win-*-setup.exe", f"*-{version}-win-*.msi"],
}
patterns = targets.get(args.target) or targets["linux"] + targets["win"]
copied = []
for pattern in patterns:
    for package in sorted((desktop / "dist").glob(pattern)):
        if package.is_file():
            shutil.copy2(package, out / package.name)
            copied.append(out / package.name)
if not copied:
    sys.exit(f"No packages found in {desktop / 'dist'} for target {args.target}.")


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


checksum_file = out / "SHA256SUMS.txt"
checksums = {}
if checksum_file.is_file():
    for line in checksum_file.read_text(encoding="utf-8").splitlines():
        parts = line.split(None, 1)
        if len(parts) == 2 and (out / parts[1]).is_file():
            checksums[parts[1]] = parts[0]
for package in copied:
    checksums[package.name] = sha256(package)
checksum_file.write_text(
    "".join(f"{checksums[name]}  {name}\n" for name in sorted(checksums)),
    encoding="utf-8",
)
print(f"Packages copied to {out} ({len(copied)} files) with SHA256SUMS.txt.")
