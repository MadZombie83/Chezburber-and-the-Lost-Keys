Chezburber and the Lost Keys 12.5.0 — Windows packages with install rollback

A keyboard-first typing adventure with six routes, 21 lessons and an offline desktop app. The game and all player saves are unchanged from 12.4.0. This release adds Windows installers, including automatic rollback of a failed install.

## Downloads

- **Windows MSI (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`
- **Windows setup program (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`
- **Windows portable zip (x64):** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`
- **Checksums:** `SHA256SUMS.txt` covers these three files.

The MSI uses Windows Installer rollback. If an MSI install fails, Windows Installer removes the changes from the failed install. A newer MSI blocks an older MSI; to go back to an older version, uninstall the newer MSI, then install the older MSI. Player saves stay.

The setup program backs up the current installation before an upgrade. If the new version fails to install, setup restores the previous files, shortcuts and uninstall entry. To go back to an older setup version, run the older setup program; player saves stay.

Both installers keep player saves in `%APPDATA%\Chezburber` on uninstall. The portable zip needs no install. Linux AppImage and unpacked packages for 12.4.0 remain on the [12.4.0 release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.4.0).

## Changes in 12.5.0

- Added a Windows x64 MSI package with Windows Installer rollback on failure. Build with `npm run dist:win:msi`; `npm run dist:win` and `npm run dist:all` now include the MSI.
- Added rollback to the NSIS Windows setup program. Before an upgrade removes the installed version, setup copies the current files and registry entries to a sibling backup folder. If the new version fails, setup restores the previous files, shortcuts and uninstall entry. A successful install removes the backup.
- Added Windows checks for MSI install, uninstall, save retention and failed-install rollback, plus setup install, failed-upgrade rollback, successful reinstall, uninstall, shortcut removal and save retention. Checks run on real Windows Server 2022 and 2025 GitHub runners.
- Windows source builds now work. `build.py` reads and writes HTML and script files as UTF-8, so `python build.py` no longer fails on Windows with `UnicodeDecodeError`.
- `desktop/app-check.cjs` now runs natively on Windows and uses a throwaway `--user-data-dir` profile so checks do not touch real saves.
- `scripts/build-packages.py` now copies only packages for the current version and writes `SHA256SUMS.txt`.

## Checks and limits

- Built and checked on GitHub Actions Windows Server 2022 and 2025 runners. The checks are silent installs and uninstalls; the interactive setup pages were not clicked through.
- A physical Windows 10 or 11 home PC was not tested.
- The packages are not code-signed. Windows SmartScreen can show an unknown-publisher warning. Signing with your own trusted certificate is documented in `desktop/README.md` (`CSC_LINK`, `CSC_KEY_PASSWORD`). No certificate is included.
- Check `SHA256SUMS.txt` before opening a package: run `Get-FileHash -Algorithm SHA256 <file>` in PowerShell and compare the value.

Saves stay in the app's own profile folder, separate from browser saves. Use **Players → Export player** for backups. The parent PIN and local Classroom edition boundary are included; there is no hosted classroom server.

Lost Keys-original code and materials are source-available proprietary software. Personal, household and classroom use is free. See the license in the repository.

[Help](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/LostKeys-Help-12.5.0.md) · [Changelog](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/CHANGELOG.md) · [Screenshots](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/blob/12.5.0/SCREENSHOTS.md) · [Source](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/tree/12.5.0)
