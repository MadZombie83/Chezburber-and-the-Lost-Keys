Chezburber and the Lost Keys 12.5.0 — Windows, Linux, Chromebook and macOS packages

A keyboard-first typing adventure with six routes, 21 lessons and an offline desktop app. The game and all player saves are unchanged from 12.4.0. This release adds Windows installers with automatic rollback of a failed install, Linux AppImage, Flatpak and Debian packages, a Chromebook package and macOS packages.

**Rebuilt on 2026-12-26:** all 12.5.0 packages now include the settings gear for **Options** in the title panel corner and in the game header, the **Options** entry in the pause dialogs, the grouped Options list with **Settings** first and **Destinations** second, and header layout fixes for narrow and short screens. They also include the typing pace fix, the one-time note when a saved pace from the old bug is reset to 6 WPM, and the version in **About**. If you installed an earlier 12.5.0 package, download and install this rebuilt package. Player saves stay.

## Downloads

- **Windows MSI (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`
- **Windows setup program (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`
- **Windows portable zip (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`
- **Linux AppImage (x86_64):** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`
- **Linux Flatpak bundle (x86_64):** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak`
- **Linux Debian package (amd64):** `Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb` — for Debian or Ubuntu and the ChromeOS Linux container.
- **Chromebook package:** `Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` — standalone offline game for Chrome in a Chromebook browser, with notes for the Linux container.
- **macOS universal DMG:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg` — Intel and Apple silicon.
- **macOS universal zip:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.zip` — Intel and Apple silicon.
- **Checksums:** `SHA256SUMS.txt` covers all the files above.

The MSI uses Windows Installer rollback. If an MSI install fails, Windows Installer removes the changes from the failed install. A newer MSI blocks an older MSI; to go back to an older version, uninstall the newer MSI, then install the older MSI. Player saves stay.

The setup program backs up the current installation before an upgrade. If the new version fails to install, setup restores the previous files, shortcuts and uninstall entry. If a restore step also fails, setup keeps the restored files or the backup for recovery, exits with code 2 and does not report that the previous version was restored. To go back to an older setup version, run the older setup program; player saves stay.

Both Windows installers keep player saves in `%APPDATA%\Chezburber` on uninstall. The portable zip needs no install.

On Linux, run the AppImage (`chmod +x` then run it), install the Flatpak bundle with `flatpak install --user ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak` and run `flatpak run com.chezburber.lostkeys`, or install the Debian package with `sudo apt install ./Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb`. On a Chromebook, open `LostKeys.html` from the Chromebook zip in Chrome, or install the Debian package in the ChromeOS Linux container. On macOS, open the DMG and copy the app to Applications, or unzip the zip and move the app to Applications.

Linux 12.4.0 AppImage and unpacked packages remain on the [12.4.0 release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.4.0).

## Changes in 12.5.0

- Added a settings gear with an inline SVG icon to the in-game header between ♫ and pause and to the title panel corner. Wide screens show an **Options** label; below 640px the button is icon-only. Both buttons are at least 44px in both directions, use the existing button style, have a tooltip (`title="Options"`) and `aria-label="Options"`, and open Options. The mini **Options** button in the title menu is removed, so the utility row has **Players** and **About**.
- The trail pause, Builder’s Workshop pause and Sibling Race pause dialogs now include **Options**. Opening Options during a run freezes the trail clock, like pause; Esc closes it. No new keyboard shortcut was added.
- Options is grouped with **Settings** first (Music & sound, Typing pace, Letter-friendly font, Left-handed finger guide, Adult controls), then **Destinations** (Rewards & wardrobe, Typing tutorial, Posture & hand placement, Lessons & routes, Keycap Kingdom when available, Builder’s Workshop, Sibling Race, Change runner, Parent dashboard, Delete player or saved data, Exit game). Classroom edition still hides Parent dashboard and Delete, and the PIN gates are unchanged.
- Header buttons, gaps and padding are tightened at 641–760px, and the daily reward message spacing and line height are adjusted at narrow and short heights so the extra gear does not crowd the header or cover the HUD.
- Added a Windows x64 MSI package with Windows Installer rollback on failure. Build with `npm run dist:win:msi`; `npm run dist:win` and `npm run dist:all` now include the MSI.
- Added rollback to the NSIS Windows setup program. Before an upgrade removes the installed version, setup copies the current files and registry entries to a sibling backup folder. If the new version fails, setup restores the previous files, shortcuts and uninstall entry. A successful install removes the backup. If a restore step fails, setup keeps the restored files or the backup, exits with code 2 and does not report success.
- Added Windows checks for MSI install, uninstall, save retention and failed-install rollback, plus setup install, failed-upgrade rollback, a forced failed restore (exit code 2, no success message and kept recovery files), successful reinstall, uninstall, shortcut removal and save retention. The public 12.4.0 check runs on real Windows Server 2022 and 2025 GitHub runners. The new Windows 12.5.0 packages are built and checked on a real Windows Server 2025 runner.
- Added Linux packages built with electron-builder: x86_64 AppImage, x86_64 Flatpak bundle (Freedesktop runtime 25.08 and Electron base app 25.08) and amd64 Debian package. `npm run dist:linux` builds all of them; `dist:flatpak` and `dist:deb` build one each.
- Added a Chromebook zip with the standalone offline game and Chromebook notes. ChromeOS can also use the Debian package in the Linux development container.
- Added macOS universal (Intel and Apple silicon) DMG and zip packages. `npm run dist:mac` builds both on macOS.
- The desktop workflow now builds and checks Linux packages on Ubuntu (AppImage, Flatpak bundle and Debian package with `desktop/app-check.cjs`) and macOS packages on macOS (DMG and zip with `desktop/app-check.cjs`), then publishes all files with one `SHA256SUMS.txt` to release 12.5.0.
- `desktop/app-check.cjs` now runs natively on macOS and uses `CHEZBURBER_USER_DATA` for a throwaway profile on all platforms.
- Windows source builds now work. `build.py` reads and writes HTML and script files as UTF-8, so `python build.py` no longer fails on Windows with `UnicodeDecodeError`.
- `desktop/app-check.cjs` runs natively on Windows and uses a throwaway profile so checks do not touch real saves.
- `scripts/build-packages.py` now copies only packages for the current version, builds Chromebook packages and writes `SHA256SUMS.txt`.
- Fixed **Options → Typing pace** for 12, 18, 24, 36 and 48 WPM: only the 6 WPM option had a value, so choosing a faster pace showed `NaN WPM` and the run and runner did not display correctly. All six options now carry their numeric value, and the pace falls back to 6 WPM if the value is unreadable. The bug was in the shared HTML and affected every platform. The 12.5.0 packages were rebuilt and replaced on 2026-12-24 with this fix and again on 2026-12-26 with the settings gear.
- Players who picked a pace above 6 WPM before the fix had an unreadable saved pace. On the first start after the update, the game heals the saved pace to 6 WPM, keeps the other preferences and shows a one-time **Typing pace reset** note. Pick a faster pace again in **Options → Typing pace**. The note does not show again on later starts.
- **About** now shows the version: “Version 12.5.0.”

## Checks and limits

- Built and checked on GitHub Actions runners: Windows Server 2022 and 2025 for the public 12.4.0 check, Windows Server 2025 for the new Windows packages, Ubuntu 24.04 for the Linux and Chromebook packages, and macOS for the universal packages. The Windows checks are silent installs and uninstalls; the interactive setup pages were not clicked through.
- The forced restore-failure check uses a test-only build of the setup. It checks exit code 2, the restore-failure message (no success message) and the kept recovery files. It does not click an interactive message box.
- Linux packages are built and checked on an Ubuntu GitHub runner under Xvfb. The Flatpak bundle is installed and run before the packaged-app check. A physical Chromebook was not tested; ChromeOS was not available in CI.
- macOS packages are built and checked on a macOS GitHub runner. A physical Mac with a home user account was not tested.
- Windows packages are not code-signed; Windows SmartScreen can show an unknown-publisher warning. The macOS app is ad-hoc signed only and is not Developer ID signed or notarized, so macOS Gatekeeper can warn. The Flatpak bundle is not signed with a repository key. To use your own signing certificates, see `desktop/README.md`.
- The gear checks cover the header order (Crew, Lessons, ♫, gear, pause), inline SVG, tooltip, aria-label and 44px target, the title panel corner gear, removal of the mini title Options button, grouped Options order, the pause Options entry, the trail clock freezing when Options opens mid-run, title Tab order, and header fit at 640px, 641px and short heights.
- The rebuilt 12.5.0 packages passed the Windows, Linux, Chromebook and macOS build and app checks on GitHub Actions runners on 2026-12-26, including checks for the title and header Options gear, choosing 24 WPM in **Options → Typing pace**, the one-time pace reset note saved as 6 WPM, and the version in **About**.
- Check `SHA256SUMS.txt` before opening a package: run `Get-FileHash -Algorithm SHA256 <file>` in PowerShell, `sha256sum -c SHA256SUMS.txt` on Linux or macOS, and compare the value.

Saves stay in the app's own profile folder, separate from browser saves. Use **Players → Export player** for backups. The parent PIN and local Classroom edition boundary are included; there is no hosted classroom server.

Lost Keys-original code and materials are source-available proprietary software. Personal, household and classroom use is free. See the license in the repository.

[Help](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/LostKeys-Help-12.5.0.md) · [Changelog](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/CHANGELOG.md) · [Screenshots](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/SCREENSHOTS.md) · [Source](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/tree/12.5.0)
