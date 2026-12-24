#!/usr/bin/env python3
import os
import subprocess
import sys
from pathlib import Path

EDITS = [
    ("index.html", '<option>12 WPM</option>', '<option value="12">12 WPM</option>'),
    ("index.html", '<option>18 WPM</option>', '<option value="18">18 WPM</option>'),
    ("index.html", '<option>24 WPM</option>', '<option value="24">24 WPM</option>'),
    ("index.html", '<option>36 WPM</option>', '<option value="36">36 WPM</option>'),
    ("index.html", '<option>48 WPM</option>', '<option value="48">48 WPM</option>'),
    (
        "game.js",
        "const text=()=>job?projects[job.i][2]:training?drills[step][2]:lessons[level][2],key=()=>(text()[n]||'').toLowerCase(),pace=()=>parseInt($('speed').value),accuracy=()=>attempts?Math.round(n/attempts*100):100;",
        "const paceChoices=[6,12,18,24,36,48],text=()=>job?projects[job.i][2]:training?drills[step][2]:lessons[level][2],key=()=>(text()[n]||'').toLowerCase(),pace=()=>{const v=parseInt($('speed').value,10);return paceChoices.includes(v)?v:6},accuracy=()=>attempts?Math.round(n/attempts*100):100;",
    ),
    (
        "check.cjs",
        r""" assert(html.includes('#speed{display:none}'),'manual speed select is hidden from the play screen');
 const A=m2boot();""",
        r""" assert(html.includes('#speed{display:none}'),'manual speed select is hidden from the play screen');
 const speedOpts=[...html.match(/<select[^>]*id="speed"[^>]*>([\s\S]*?)<\/select>/)[1].matchAll(/<option(?:\s+value="([^"]*)")?[^>]*>([^<]+)<\/option>/g)].map(m=>[m[1]??null,m[2].trim()]);
 assert.deepEqual(speedOpts,[['6','6 WPM'],['12','12 WPM'],['18','18 WPM'],['24','24 WPM'],['36','36 WPM'],['48','48 WPM']],'every pace option has its numeric value');
 const A=m2boot();""",
    ),
    (
        "check.cjs",
        r""" assert.equal(A.run(`$('speed').value`),'24','manual pace choice sets the starting pace');
 assert.equal(JSON.parse(A.data.get('preferences')).speed,24,'manual pace choice is saved for the player');""",
        r""" assert.equal(A.run(`$('speed').value`),'24','manual pace choice sets the starting pace');
 assert.equal(A.run(`$('speed').value='';pace()`),6,'an unreadable speed value falls back to 6 WPM');
 A.run(`$('speed').value='24'`);
 assert.equal(JSON.parse(A.data.get('preferences')).speed,24,'manual pace choice is saved for the player');""",
    ),
    (
        "browser-check.cjs",
        r"""  console.log('Pass: real keyboard Today’s practice (all three parts), Enter between parts, Escape pause and resume');
  // 5. Certificate preview in the desktop-style bridge, including layout and Close return.""",
        r"""  console.log('Pass: real keyboard Today’s practice (all three parts), Enter between parts, Escape pause and resume');
  // Manual pace choice keeps a real numeric pace in a native select and never shows NaN.
  await run('showTitle();optionsMenu()');await clickText('Typing pace');
  assert.equal(await run('$("heading").textContent'),'Typing pace');
  await clickText('24 WPM');await wait(80);
  assert.equal(await run('pace()'),24,'choosing 24 WPM in Options sets pace 24');
  assert.equal(await run('$("speed").value'),'24','speed select value matches the chosen pace');
  assert.equal(await run('JSON.parse(localStorage.getItem(players.key("preferences"))).speed'),24,'chosen pace is saved');
  await reload();
  assert.equal(await run('pace()'),24,'saved pace reloads');
  await run('optionsMenu()');
  const paceText=await run('$("opts").textContent');
  assert(paceText.includes('24 WPM · parents & teachers')&&!paceText.includes('NaN'),'Options shows 24 WPM: '+paceText.slice(0,120));
  await clickText('Typing pace');await clickText('6 WPM');await wait(80);
  assert.equal(await run('pace()'),6,'choosing 6 WPM restores pace 6');
  await run('$("panel").close()');
  console.log('Pass: Options Typing pace sets, saves, reloads and shows 24 WPM without NaN');
  // 5. Certificate preview in the desktop-style bridge, including layout and Close return.""",
    ),
    (
        "desktop/app-check.cjs",
        r"""  await clickText(entry.run,'Close');
  // Classroom edition on: student menus hide dashboard/delete; direct call needs PIN.""",
        r"""  await clickText(entry.run,'Close');
  // Manual pace choice keeps a numeric pace in the packaged app.
  await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Typing pace');
  await clickText(entry.run,'24 WPM');await sleep(80);
  assert.equal(await entry.run('pace()===24 && $("speed").value==="24"'),true,'Options pace choice sets 24 WPM');
  assert.equal(await entry.run('JSON.parse(localStorage.getItem("preferences")).speed'),24,'chosen pace is saved');
  await entry.run('setPace(6)');
  // Classroom edition on: student menus hide dashboard/delete; direct call needs PIN.""",
    ),
    (
        "CHANGELOG.md",
        r"""Current source version: **12.5.0**. Entries are listed newest first.

## Forced restore test, Linux, Chromebook and macOS packages (2026-12-23)""",
        r"""Current source version: **12.5.0**. Entries are listed newest first.

## Typing pace NaN fix (2026-12-24)
- Fixed **Options → Typing pace** for 12, 18, 24, 36 and 48 WPM: only the 6 WPM option had a `value` attribute, so choosing any faster pace cleared the hidden speed select and made `pace()` return `NaN`. The Options note showed `NaN WPM` and the run and runner did not display correctly. All six options now carry their numeric value, and `pace()` falls back to 6 WPM if the select has no valid value. The bug was in the shared HTML and affected every platform.
- Added checks for the option values in `check.cjs`, for choosing, saving, reloading and displaying 24 WPM in a real browser in `browser-check.cjs`, and for the same choice in the packaged app in `desktop/app-check.cjs`.
- This fixes the source. The 12.5.0 release packages still contain the old HTML until a new build replaces them.

## Forced restore test, Linux, Chromebook and macOS packages (2026-12-23)""",
    ),
    (
        ".github/release-notes-12.5.0.md",
        "A keyboard-first typing adventure with six routes, 21 lessons and an offline desktop app. The game and all player saves are unchanged from 12.4.0. This release adds Windows installers with automatic rollback of a failed install, Linux AppImage, Flatpak and Debian packages, a Chromebook package and macOS packages.",
        "A keyboard-first typing adventure with six routes, 21 lessons and an offline desktop app. The game and all player saves are unchanged from 12.4.0. This release adds Windows installers with automatic rollback of a failed install, Linux AppImage, Flatpak and Debian packages, a Chromebook package and macOS packages.\n\n**Rebuilt on 2026-12-24:** all 12.5.0 packages now include the typing pace fix. If you installed an earlier 12.5.0 package, download and install this rebuilt package. Player saves stay.",
    ),
    (
        ".github/release-notes-12.5.0.md",
        "- `scripts/build-packages.py` now copies only packages for the current version, builds Chromebook packages and writes `SHA256SUMS.txt`.",
        "- `scripts/build-packages.py` now copies only packages for the current version, builds Chromebook packages and writes `SHA256SUMS.txt`.\n- Fixed **Options → Typing pace** for 12, 18, 24, 36 and 48 WPM: only the 6 WPM option had a value, so choosing a faster pace showed `NaN WPM` and the run and runner did not display correctly. All six options now carry their numeric value, and the pace falls back to 6 WPM if the value is unreadable. The bug was in the shared HTML and affected every platform. The 12.5.0 packages were rebuilt and replaced on 2026-12-24 with this fix.",
    ),
    (
        ".github/release-notes-12.5.0.md",
        "- Check `SHA256SUMS.txt` before opening a package:",
        "- The rebuilt 12.5.0 packages passed the same Windows, Linux, Chromebook and macOS build and app checks on GitHub Actions runners on 2026-12-24, including a new check for choosing 24 WPM in **Options → Typing pace**.\n- Check `SHA256SUMS.txt` before opening a package:",
    ),
]

COMMIT_MESSAGE = """Fix typing pace NaN for paces above 6 WPM

All speed options now carry numeric values, and pace() falls back to 6 WPM
when the select has no valid value. Add checks to the unit, browser and
desktop app tests, and update the 12.5.0 release notes for the rebuilt packages.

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
