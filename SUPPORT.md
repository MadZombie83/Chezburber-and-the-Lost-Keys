# Chezburber and the Lost Keys support

Chezburber and the Lost Keys is a free source-available game from Chezburber Studios. Support is provided as available; there is no guaranteed response time.

## Get started

1. Build the standalone game from source with `python3 build.py`, then open `LostKeys.html` in a modern browser.
2. For the desktop window, follow [desktop/README.md](desktop/README.md): run `python3 build.py` in the game root, then run `npm install` and `npm start` in `desktop`.
3. Read [LostKeys-Help-12.5.0.md](LostKeys-Help-12.5.0.md) for controls, Sibling Race, lessons, accessibility options, profiles, Parent PIN and Classroom edition, save handling, and the Windows, Linux and macOS packages.
4. Before changing browsers, devices or desktop profiles, use **Players → Export player** for a backup. Keep the exported file private.

The game runs offline. It does not need an account, server and network connection. There is no hosted public demo or hosted classroom server.

## Ask a question

Use [GitHub Discussions](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/discussions) for setup, controls, accessibility and testing feedback. Mention the game version, operating system, browser or desktop edition and what you are trying to do. A GitHub account is needed to post.

If you cannot use GitHub, email **chezburbermerch@gmail.com**. Do not email parent PINs, exported player files, full saves or personal player records.

## Report a bug

1. Check [existing issues](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/issues) for the same problem.
2. Choose [Bug report](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/issues/new/choose).
3. Describe the steps, expected result and actual result. Include the version and device or operating system.
4. Share only a short, redacted error excerpt or screenshot. Check screenshots for player names, parent PIN dialogs and private information before posting.

Never post passwords, tokens, parent PINs, pairing codes, player names, saved data, exported player JSON files, backups or complete logs. Public posts can be copied even after deletion. Keep your original saves private; a maintainer can ask for a safe excerpt if needed.

Suspected security problems should be [reported privately](SECURITY.md), not as public issues.

## Parent PIN and local data

The parent PIN protects the Parent dashboard, cross-player reports, data deletion and Adult controls. Five wrong tries lock entry for 20 seconds, and the lockout survives reloads. If the PIN record is damaged, protected screens stay closed. Clearing browser site data resets the PIN, but also erases local saves and profiles; keep an Export player file first.

Classroom edition is a local device boundary. It hides Parent dashboard and Delete entries from student screens, but it is not a hosted classroom service with teacher accounts, rosters or a class server. Anyone with access to the same browser or desktop profile can use the local save data unless it is exported and removed.

## Platform and testing limits

- **Linux desktop:** the unpacked app, AppImage, Flatpak bundle and Debian package are checked on an Ubuntu runner under Xvfb with isolated test profiles. The Flatpak bundle is installed and run before the packaged-app check. Install the AppImage by making it executable, or install the Flatpak bundle with `flatpak install --user ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak` and run `flatpak run com.chezburber.lostkeys`. The Flatpak bundle is not signed with a repository key.
- **Windows desktop:** the public 12.4.0 zip passes the full packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. Checks cover silent MSI install, uninstall with the save folder kept, failed-install rollback and cleanup; silent setup install, failed-upgrade rollback of old files, shortcuts and uninstall entry, a forced restore failure that exits with code 2, shows no success message and keeps recovery files, reinstall, uninstall with the save folder kept, and desktop and Start menu shortcut creation and removal. A home Windows 10 or 11 PC was not tested. The packages are unsigned, so Windows can show a SmartScreen warning; signing steps are in [desktop/README.md](desktop/README.md).
- **macOS desktop:** the universal DMG and zip pass the packaged-app check on a macOS runner. The app is ad-hoc signed only, not Developer ID signed or notarized, so Gatekeeper can warn; right-click the app and choose Open, or allow it in System Settings > Privacy & Security. No Apple certificate is included. A physical Mac with a home user account was not tested.
- **Chromebooks:** `Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` contains `LostKeys.html` for Chrome and notes for the Linux container. The Debian package can be installed in the ChromeOS Linux development container. Chrome opened `LostKeys.html` from local storage in tests; a physical Chromebook was not available.
- **Keyboard:** a physical keyboard is required. Touch-only devices are not a target platform.
- **Classroom:** only the local boundary is included. A hosted Classroom Edition is not built.

See [TESTING-DEMO.md](TESTING-DEMO.md) for test and demo details.
