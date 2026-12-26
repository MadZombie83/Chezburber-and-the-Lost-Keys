# Desktop app

This folder wraps the standalone game in a desktop window (Electron). It uses the same `LostKeys.html` and the same saves logic, stored in the app's own profile folder, so it runs without a browser tab and without a network connection.

## Run from source

From the game root (the folder above `desktop`):

```sh
python3 build.py   # builds LostKeys.html and copies it into desktop/app/
cd desktop
npm install
npm start
```

## Build the game

After the steps above, in the `desktop` folder:

```sh
npm run dist
```

This writes the unpacked game to `desktop/dist/linux-unpacked/chezburber` and a single-file AppImage to `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`.

For Linux AppImage, Flatpak bundle and Debian package (also from `desktop`):

```sh
npm run dist:linux      # AppImage, Flatpak bundle, Debian package and unpacked folder
npm run dist:flatpak    # Linux Flatpak bundle only
npm run dist:deb        # Linux Debian package only
```

The Flatpak target needs `flatpak-builder` and the Freedesktop 25.08 runtime, SDK and Electron base app. For example, on Ubuntu or Debian with Flatpak installed:

```sh
flatpak remote-add --if-not-exists --user flathub https://flathub.org/repo/flathub.flatpakrepo
flatpak install --user flathub org.freedesktop.Platform//25.08 org.freedesktop.Sdk//25.08 org.electronjs.Electron2.BaseApp//25.08
```

The Linux outputs are `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`, `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak` and `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb`. Install the Flatpak bundle with `flatpak install --user ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak`, then run `flatpak run com.chezburber.lostkeys`. Install the Debian package with `sudo apt install ./Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb` on Debian, Ubuntu or the ChromeOS Linux container.

For Windows (also from `desktop`):

```sh
npm run dist:win        # Windows MSI, setup and portable zip
npm run dist:win:msi    # Windows MSI only
npm run dist:win:setup  # Windows setup only
npm run dist:win:zip    # Windows portable zip only
npm run dist:all        # Linux AppImage, unpacked folder, Windows MSI, setup and zip
```

The Windows outputs are `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`, `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe` and `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`. All use the same `app/LostKeys.html`, `main.js` and `preload.js`. Building the setup on Linux needs Wine available as `wine`; if your system provides only `wine64`, put a small `wine` wrapper that runs `wine64` in your `PATH` before building.

For macOS (on a Mac with Xcode command line tools):

```sh
npm run dist:mac        # universal DMG and zip for Intel and Apple silicon
```

The macOS outputs are `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg` and `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.zip`. The app is ad-hoc signed only and is not Developer ID signed or notarized. macOS Gatekeeper can warn; to open it, right-click the app and choose Open, or allow it in System Settings > Privacy & Security. No Apple certificate is included. To sign and notarize with your own Apple Developer ID, set the standard electron-builder signing and notarization variables before the build and keep the certificate and passwords out of the repository and chat.

For a Chromebook browser package, from the game root:

```sh
python3 scripts/build-chromebook-package.py
```

This writes `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` with the standalone `LostKeys.html`, `README.txt` and `LICENSE.txt`. Chromebooks can open `LostKeys.html` in Chrome from local storage, or install the Debian package in the ChromeOS Linux development container.

The MSI uses Windows Installer rollback: a failed install removes its changes. The setup is an assisted installer. It installs for the current user by default, lets you choose the install folder, creates desktop and Start menu shortcuts, can start the game when it finishes, backs up the current installation before an upgrade, restores the old files, shortcuts and uninstall entry if the new version fails, and includes an uninstaller that keeps player saves. If a setup restore step fails, setup keeps any restored files or the backup for recovery, exits with code 2 and does not report that the previous version was restored. The portable zip needs no install.

## Sign Windows packages

No code-signing certificate is included. Unsigned packages can show a Windows SmartScreen or unknown-publisher warning. To sign with your own trusted code-signing certificate, set the standard electron-builder variables before the build. In PowerShell:

```powershell
$env:CSC_LINK = "C:\path\to\certificate.pfx"
$env:CSC_KEY_PASSWORD = "your-password"
npm run dist:win
```

In a POSIX shell:

```sh
CSC_LINK=/path/certificate.pfx CSC_KEY_PASSWORD=your-password npm run dist:win
```

Electron-builder signs the app and setup when `CSC_LINK` is set. Keep certificate files, passwords and tokens out of the repository and out of chat. After a build, give users `SHA256SUMS.txt` so they can run `Get-FileHash -Algorithm SHA256 <file>` in PowerShell and compare the value before they open a package.

## Controls

- The game starts full screen. `F11` toggles full screen (through the preload bridge), and the choice is remembered for the next start.
- `Ctrl+Q` quits.
- `Esc` opens the pause menu. Choose **Exit game** there to quit.
- All other keys go to the game.

## Offline

The desktop window cancels every network request and blocks new windows. It loads only the local `app/LostKeys.html` file. The game makes no network calls. The Flatpak bundle has the default desktop permissions, and the app itself still cancels every network request.

## Packaged app check

From the game root, `node desktop/app-check.cjs [path-to-executable]` starts the packaged game and checks the title page, preload bridge, parent PIN setup and lock, Classroom edition student blocks, real keyboard input, certificate preview, **Exit game** and restart persistence. On current builds it also checks the title corner Options gear and the in-game header gear (order, inline SVG, tooltip, label and 44px target). Without a path it checks `dist/linux-unpacked/chezburber` on Linux, `dist/win-unpacked/Chezburber and the Lost Keys.exe` on Windows or `dist/mac-universal/Chezburber and the Lost Keys.app/Contents/MacOS/Chezburber and the Lost Keys` on macOS.

- On Linux it uses `xvfb-run` when `DISPLAY` is not set, a throwaway `XDG_CONFIG_HOME`, and needs Node 22+. Pass an AppImage path to check that build too; the script sets `APPIMAGE_EXTRACT_AND_RUN=1`.
- On Windows it runs the `.exe` directly, captures errors, and uses a throwaway profile folder. It does not touch your real saves. Node 22+ is needed.
- On macOS it runs the app executable directly with a throwaway profile and Node 22+.
- On all platforms, `CHEZBURBER_USER_DATA` points the app at the throwaway profile folder. A Windows `.exe` run on Linux is treated as a Wine check.
- To check an installed Flatpak bundle, install it, then pass a small wrapper such as `#!/bin/sh\nexec flatpak run com.chezburber.lostkeys "$@"` to `desktop/app-check.cjs`.
- `desktop/ci/windows-upgrade-pace-check.ps1` runs the Windows upgrade check. It downloads the verified public 12.4.0 zip and rebuilt 12.5.0 setup, saves a bad pace with the 12.4.0 app, runs the setup over the install folder and verifies the upgraded app twice. It needs a clean `%APPDATA%\Chezburber` save folder and stops if that folder already exists. The helper `desktop/ci/windows-upgrade-pace-check.cjs` has `seed` and `verify` modes; `verify` checks the reset note on the first start and its absence on the second start. On Linux and macOS, pass `--profile-dir` to use a throwaway profile for a local dry run.

The GitHub Actions workflow `.github/workflows/windows.yml` runs on `windows-2022` and `windows-2025` for the public 12.4.0 check, `windows-2025` for the new Windows packages, `ubuntu-24.04` and `macos-15-intel`. On `windows-2025`, the `upgrade-pace` job downloads and verifies the public 12.4.0 build and the rebuilt 12.5.0 setup. It saves a bad 24 WPM pace, player name, parent PIN and letter-friendly font with the 12.4.0 app in the real `%APPDATA%\Chezburber` save folder, runs the rebuilt setup silently over that folder, then checks that the save stays, the pace heals to 6 WPM and the reset note shows once. On Windows the workflow also downloads and verifies the public 12.4.0 zip, runs the full app check, builds the current MSI, setup and zip from source, runs the app check on each package, then installs and uninstalls the MSI silently, checks shortcuts, save retention, failed-install rollback and cleanup, and runs the full app check. Each MSI command has a 180-second timeout, with heartbeat progress lines and log tails on failure. It also builds a forced-failure setup for successful rollback and a forced restore-failure setup. The rollback test checks that a failed upgrade restores the old files, shortcuts, uninstall entry and install registry key. The forced restore-failure test checks exit code 2, that the success message is not used, and that the restored files and saved `.reg` recovery files are kept. It then checks a successful reinstall and uninstall, and checks that a marker in the `%APPDATA%\Chezburber` save folder remains. On Ubuntu it builds and checks the x86_64 AppImage, x86_64 Flatpak bundle, amd64 Debian package and Chromebook zip. On macOS it builds and checks the universal DMG and zip. The new MSI, setup and zip are built and checked on `windows-2025`. The publish job writes one `SHA256SUMS.txt` for all release files. The 12.5.0 release files come from run `51896598794` and match `SHA256SUMS.txt`.

The automated Windows checks use the silent install path. They do not click through the interactive setup pages or message boxes. If the run fails at an uninstall or package check, read the job log in the Actions tab.

## App-menu launcher

From the `desktop` folder, after `npm run dist`, install an app-menu entry with the real icon:

```sh
bash install-launcher.sh
```

This writes `~/.local/share/applications/chezburber.desktop` and copies the icon to `~/.local/share/icons/hicolor/512x512/apps/chezburber.png`. The entry starts the unpacked build (`dist/linux-unpacked/chezburber`), or the newest AppImage if the unpacked build is missing. No terminal opens. The launcher is for Linux only.

Remove the entry again with:

```sh
bash install-launcher.sh --uninstall
```
