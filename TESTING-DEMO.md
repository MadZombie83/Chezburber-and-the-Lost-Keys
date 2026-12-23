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
node lock-check.cjs
node stress.cjs
node audio-check.cjs
node export.cjs
node desktop/pdf-check.cjs
node layout-check.cjs
node browser-check.cjs
node desktop/app-check.cjs
```

`browser-check.cjs` needs Node 22+ and Chrome or Chromium. `desktop/app-check.cjs` checks the packaged desktop build. On Linux it uses `xvfb-run` when no display is set and a throwaway `XDG_CONFIG_HOME`; on Windows it runs the `.exe` directly with `--user-data-dir` pointing at a throwaway profile. These checks must not touch the real `~/.config/Chezburber` folder or the real Windows save folder.

Real Windows checks run in GitHub Actions (`workflow_dispatch` on `.github/workflows/windows.yml`). They run on `windows-2022` and `windows-2025`, download and verify the public 12.4.0 zip, build the current Windows MSI, setup and zip, and run the full app check on each package. The MSI check runs each command with a 180-second timeout, prints start, wait, exit and elapsed progress lines, and prints log tails on failure. It covers silent install, shortcuts, uninstall with the save folder kept, failed-install rollback from a blocked file, and cleanup. The setup check covers silent install, shortcuts, failed-upgrade rollback of old files, shortcuts, uninstall entry and install registry key, successful reinstall, uninstall with the save folder kept, and shortcut removal. If a setup restore step fails, setup keeps any restored files or the backup, exits with an error and does not report success. The Windows Server 2022 job writes `SHA256SUMS.txt` and uploads the tested MSI, setup, zip and checksums as the `windows-tested-12.5.0` artifact. The 12.5.0 files on the GitHub release come from that tested artifact and match `SHA256SUMS.txt`.

## What is checked

- Core rules, lessons, saves, profiles, rewards, kingdom, workshop and Today's practice.
- Sibling Race split-key routing, wrong-half keys, pause, win and both-caught endings, guest save isolation, opt-in profile recording and lower-stage difficulty.
- Simplified title layout (Play, greyed then active Explore, utility row, guided tutorial film, two-click destinations) and accuracy-first result cards, 90% star rule, pace suggestions, progress report hierarchy and dashboard WPM.
- Letter-friendly font and left-handed mirrored finger guide toggles, per-profile persistence, export/import validation and real Chrome layout with the font on.
- Parent PIN setup, salted storage, persistent lockout, token expiry, PIN gates and Classroom edition blocks.
- Corrupt saves, blocked storage, many players, import fuzz and long sessions.
- MIDI and sound playback state, plus desktop PDF/print bridge handlers.
- 320 daily-reward layout cases.
- Real headless Chrome checks at seven window sizes, PIN and Classroom flows, keyboard practice, certificate preview, offline behavior and a long stress run.
- Packaged Linux app and AppImage under Xvfb.
- Real Windows runners (Windows Server 2022 and 2025): the public 12.4.0 zip, the current 12.5.0 MSI, setup and zip, the full packaged-app check, MSI install rollback, setup failed-upgrade rollback, reinstall, desktop and Start menu shortcuts, uninstall, shortcut removal, and save-folder retention.
- Windows source build with `python3 build.py` and `npm run dist:win` (after fixing UTF-8 reads in `build.py`).

## What is not checked

- A physical Windows 10 or 11 home PC. The Windows checks use real Windows Server 2022 and 2025 runners.
- The interactive setup pages (folder choice, options, finish-page launch). The automated Windows checks use the silent install path.
- A real code-signed Windows package and the SmartScreen reputation flow. Unsigned packages are checked; signing steps are documented but no certificate is included.
- A physical Chromebook. Chrome file:// play was tested on Linux.
- A real printed page, touch hardware or a hosted Classroom Edition.
- Real screen-reader acceptance. Voice narration uses optional local device speech and stays silent when no local voice exists.

Screenshots in [SCREENSHOTS.md](SCREENSHOTS.md) use sample or test data. No private saves or real player information are used.
