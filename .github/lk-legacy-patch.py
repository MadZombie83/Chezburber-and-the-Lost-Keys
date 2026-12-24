#!/usr/bin/env python3
import os
import subprocess
import sys
from pathlib import Path

EDITS = [
    (
        "desktop/app-check.cjs",
        " const exe=process.argv[2]?path.resolve(process.argv[2]):defaultExe;\n assert(fs.existsSync(exe),'packaged executable not found: '+exe);",
        " const exe=process.argv[2]?path.resolve(process.argv[2]):defaultExe;\n const legacyPace=process.argv.includes('--legacy-pace');\n assert(fs.existsSync(exe),'packaged executable not found: '+exe);",
    ),
    (
        "desktop/app-check.cjs",
        "  // Manual pace choice keeps a numeric pace in the packaged app.\n  await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Typing pace');\n  await clickText(entry.run,'24 WPM');await sleep(80);\n  assert.equal(await entry.run('pace()===24 && $(\"speed\").value===\"24\"'),true,'Options pace choice sets 24 WPM');\n  assert.equal(await entry.run('JSON.parse(localStorage.getItem(\"preferences\")).speed'),24,'chosen pace is saved');\n  await entry.run('setPace(6)');",
        "  // Manual pace choice keeps a numeric pace in the packaged app. The public 12.4.0 zip predates the fix.\n  if(!legacyPace){\n   await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Typing pace');\n   await clickText(entry.run,'24 WPM');await sleep(80);\n   assert.equal(await entry.run('pace()===24 && $(\"speed\").value===\"24\"'),true,'Options pace choice sets 24 WPM');\n   assert.equal(await entry.run('JSON.parse(localStorage.getItem(\"preferences\")).speed'),24,'chosen pace is saved');\n   await entry.run('setPace(6)');\n  }",
    ),
    (
        ".github/workflows/windows.yml",
        "          if (-not $exe) { throw 'The 12.4.0 packaged game exe was not found in the zip.' }\n          node desktop/app-check.cjs $exe.FullName",
        "          if (-not $exe) { throw 'The 12.4.0 packaged game exe was not found in the zip.' }\n          node desktop/app-check.cjs $exe.FullName --legacy-pace",
    ),
]

COMMIT_MESSAGE = """Skip the pace fix check for the public 12.4.0 package

The 12.4.0 release keeps the old speed select and must stay unchanged.
Add --legacy-pace to desktop/app-check.cjs and use it only for the
public 12.4.0 zip check; all 12.5.0 package checks still require the fix.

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
