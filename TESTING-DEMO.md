# Chezburber and the Lost Keys demo and testing

There is no hosted public demo right now. The game runs locally and offline.

## Try the game

Build the standalone game with `python3 build.py`, then open `LostKeys.html` in a modern browser. For the desktop window, see [desktop/README.md](desktop/README.md).

The game uses browser storage for profiles and saves. Use fictional nicknames and do not enter real personal information. To reset local browser state, clear the site data for the file or local origin after exporting anything you want to keep. Desktop saves live in the app's own profile folder, separate from the browser.

## Automated checks

Run these from the game root:

```sh
python3 build.py
node check.cjs
node docs-check.cjs
node lock-check.cjs
node stress.cjs
node audio-check.cjs
node export.cjs
node desktop/pdf-check.cjs
node layout-check.cjs
node browser-check.cjs
node desktop/app-check.cjs
```

`browser-check.cjs` needs Node 22+ and Chrome or Chromium. `desktop/app-check.cjs` checks the packaged desktop build. On Linux it uses `xvfb-run` when no display is set and a throwaway `XDG_CONFIG_HOME`; on Windows it runs the `.exe` directly; on macOS it runs the app executable directly. All platforms set `CHEZBURBER_USER_DATA` to a throwaway profile so checks never touch the real save folder.

Desktop checks run in GitHub Actions (`workflow_dispatch` on `.github/workflows/windows.yml`). On `windows-2022` and `windows-2025` the workflow downloads and verifies the public 12.4.0 zip. A separate `windows-2025` job (`upgrade-pace`) downloads and verifies the public 12.4.0 build and the rebuilt 12.5.0 setup. It puts the 12.4.0 build in the install folder and runs it with the real `%APPDATA%\Chezburber` save folder. Through the game UI it sets a parent PIN, turns on the letter-friendly font, renames Player 1 to `Pace Tester` and chooses 24 WPM in **Options → Typing pace**, which the old build saves as `speed: null`. It then runs the rebuilt 12.5.0 setup silently over that folder and starts the installed app twice. It checks that the save stays, the pace heals to 6 WPM and the reset note shows once and not again. The job needs a clean save folder and fails if `%APPDATA%\Chezburber` already exists. On `windows-2025` the workflow also builds the current Windows MSI, setup and zip, and runs the full app check on each package. The MSI check runs each command with a 180-second timeout, prints start, wait, exit and elapsed progress lines, and prints log tails on failure. It covers silent install, shortcuts, uninstall with the save folder kept, failed-install rollback from a blocked file, and cleanup. The setup check covers silent install, shortcuts, failed-upgrade rollback of old files, shortcuts, uninstall entry and install registry key, successful reinstall, uninstall with the save folder kept, and shortcut removal. A separate forced restore-failure setup is built with test-only defines; its test checks exit code 2, that the success message is not used, that the failure message names the kept recovery folder, and that the restored game files and saved `lk-install.reg` and `lk-uninstall.reg` files remain. On `ubuntu-24.04` the workflow builds the x86_64 AppImage, x86_64 Flatpak bundle (Freedesktop runtime 25.08 and Electron base app 25.08), amd64 Debian package and Chromebook zip, then runs `desktop/app-check.cjs` on the AppImage, the installed Flatpak bundle and the executable extracted from the Debian package. On `macos-15-intel` it builds the universal DMG and zip, mounts the DMG and extracts the zip, and runs `desktop/app-check.cjs` on both apps. The publish job downloads the Windows, Linux and macOS artifacts, writes one `SHA256SUMS.txt` covering all release files, checks it with `sha256sum -c`, and uploads everything to release 12.5.0 and updates the release notes. The 12.5.0 files on the GitHub release come from workflow run `51598633484` and match `SHA256SUMS.txt`.

## What is checked

- Core rules, lessons, saves, profiles, rewards, kingdom, workshop and Today's practice.
- Sibling Race split-key routing, wrong-half keys, pause, win and both-caught endings, guest save isolation, opt-in profile recording and lower-stage difficulty.
- Simplified title layout (Play, greyed then active Explore, Players and About utility row, title corner Options gear, guided tutorial film, two-click destinations) and accuracy-first result cards, 90% star rule, pace suggestions, progress report hierarchy and dashboard WPM.
- Options gear in the title panel corner and in-game header (Crew · Lessons · ♫ · gear · pause), pause Options entry, grouped Options (Settings first, then Destinations), classroom hiding, PIN gates, and the trail clock freezing when Options opens mid-run; header fit at 640px, 641px and short-height sizes.
- Letter-friendly font and left-handed mirrored finger guide toggles, per-profile persistence, export/import validation and real Chrome layout with the font on.
- Version and docs agreement through `docs-check.cjs`: version strings in `game.js`, desktop package files and current docs, the current Help link, package names, the 12.5.0 release run ID and every screenshot path.
- One-time typing pace reset note for a bad saved pace from the old bug, saved as 6 WPM after the note, and the version shown in About (core checks, real Chrome and packaged app).
- Parent PIN setup, salted storage, persistent lockout, token expiry, PIN gates and Classroom edition blocks.
- Corrupt saves, blocked storage, many players, import fuzz and long sessions.
- MIDI and sound playback state, plus desktop PDF/print bridge handlers.
- 320 daily-reward layout cases, including crowded headers with the added gear.
- Real headless Chrome checks at seven window sizes, real pointer clicks on the Options gear from the title, mid-lesson, mid-run and pause, mid-run trail clock freeze and resume, header crowding at 640px and short heights, PIN and Classroom flows, keyboard practice, the pace reset note and About version, certificate preview, offline behavior and a long stress run.
- Packaged Linux app and AppImage under Xvfb, plus the Flatpak bundle and extracted Debian package on an Ubuntu runner.
- Chromebook zip contents: standalone `LostKeys.html`, Chromebook notes and license.
- Real Windows runners: the public 12.4.0 zip on Windows Server 2022 and 2025, and the current 12.5.0 MSI, setup and zip on Windows Server 2025, the full packaged-app check, MSI install rollback, setup failed-upgrade rollback, forced restore failure (exit code 2, no success message, kept recovery files), reinstall, desktop and Start menu shortcuts, uninstall, shortcut removal, and save-folder retention.
- Windows upgrade check: the public 12.4.0 build saves a bad typing pace (24 WPM saved as `speed: null`), player name, parent PIN and letter-friendly font in the real `%APPDATA%\Chezburber` save folder; the rebuilt 12.5.0 setup replaces the app files and keeps the save folder; the upgraded app keeps the save, heals the pace to 6 WPM, shows the **Typing pace reset** note once (not on the next start) and shows “Version 12.5.0.” in **About**.
- Windows source build with `python3 build.py` and `npm run dist:win` (after fixing UTF-8 reads in `build.py`).
- macOS universal DMG and zip built on a macOS runner and checked with the packaged-app check.
- Flatpak build with runtime 25.08 and the Electron base app; bundle install and run under Xvfb.

## What is not checked

- A physical Windows 10 or 11 home PC. The Windows checks use real Windows Server 2022 and 2025 runners for the public 12.4.0 zip and Windows Server 2025 for the new Windows packages.
- The interactive setup pages (folder choice, options, finish-page launch) and message-box clicks. The automated Windows checks use the silent install path; the forced restore-failure test checks the message text through a test-only log.
- A real code-signed Windows package and the SmartScreen reputation flow. Unsigned packages are checked; signing steps are documented but no certificate is included.
- macOS Gatekeeper, notarization and a physical Mac with a home user account. The DMG and zip are checked on a macOS runner with an ad-hoc signed app.
- A physical Chromebook or ChromeOS Linux container. The standalone game is checked in Chrome on Linux; the Chromebook zip and Debian package are built and checked on Ubuntu.
- A real printed page, touch hardware or a hosted Classroom Edition.
- Real screen-reader acceptance. Voice narration uses optional local device speech and stays silent when no local voice exists.

Screenshots in [SCREENSHOTS.md](SCREENSHOTS.md) use sample or test data. No private saves or real player information are used.
