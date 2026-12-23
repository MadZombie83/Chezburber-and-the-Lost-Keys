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

This writes the unpacked game to `desktop/dist/linux-unpacked/chezburber` and a single-file AppImage to `desktop/dist/`.

For Windows (also from `desktop`):

```sh
npm run dist:win        # Windows MSI, setup and portable zip
npm run dist:win:msi    # Windows MSI only
npm run dist:win:setup  # Windows setup only
npm run dist:win:zip    # Windows portable zip only
npm run dist:all        # Linux AppImage, unpacked folder, Windows MSI, setup and zip
```

The Windows outputs are `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`, `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe` and `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`. All use the same `app/LostKeys.html`, `main.js` and `preload.js`. Building the setup on Linux needs Wine available as `wine`; if your system provides only `wine64`, put a small `wine` wrapper that runs `wine64` in your `PATH` before building.

The MSI uses Windows Installer rollback: a failed install removes its changes. The setup is an assisted installer. It installs for the current user by default, lets you choose the install folder, creates desktop and Start menu shortcuts, can start the game when it finishes, backs up the current installation before an upgrade, restores the old files, shortcuts and uninstall entry if the new version fails, and includes an uninstaller that keeps player saves. The portable zip needs no install.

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

The desktop window cancels every network request and blocks new windows. It loads only the local `app/LostKeys.html` file. The game makes no network calls.

## Packaged app check

From the game root, `node desktop/app-check.cjs [path-to-executable]` starts the packaged game and checks the title page, preload bridge, parent PIN setup and lock, Classroom edition student blocks, real keyboard input, certificate preview, **Exit game** and restart persistence. Without a path it checks `dist/linux-unpacked/chezburber` on Linux or `dist/win-unpacked/Chezburber and the Lost Keys.exe` on Windows.

- On Linux it uses `xvfb-run` when `DISPLAY` is not set, a throwaway `XDG_CONFIG_HOME`, and needs Node 22+. Pass an AppImage path to check that build too; the script sets `APPIMAGE_EXTRACT_AND_RUN=1`.
- On Windows it runs the `.exe` directly, captures errors, and passes `--user-data-dir` with a throwaway profile folder. It does not touch your real saves. Node 22+ is needed.
- A Windows `.exe` run on Linux is treated as a Wine check.

The GitHub Actions workflow `.github/workflows/windows.yml` runs on `windows-2022` and `windows-2025`. It downloads and verifies the public 12.4.0 zip, runs the full app check, builds the current MSI, setup and zip from source, runs the app check on each package, then installs and uninstalls the MSI silently, checks shortcuts, save retention, failed-install rollback and cleanup, and runs the full app check. Each MSI command has a 180-second timeout, with heartbeat progress lines and log tails on failure. It also builds a forced-failure setup, checks that a failed upgrade restores the old files, shortcuts, uninstall entry and install registry key, checks a successful reinstall and uninstall, and checks that a marker in the `%APPDATA%\Chezburber` save folder remains. If a setup restore step fails, setup keeps any restored files or the backup for recovery, exits with an error and reports the failure. The Windows Server 2022 job writes `SHA256SUMS.txt` and uploads the tested MSI, setup, zip and checksums as the `windows-tested-12.5.0` artifact. The workflow is started by hand from the Actions tab; set `publish_release` to publish the tested files to GitHub release 12.5.0 from `main`.

The automated checks use the silent install path. They do not click through the interactive setup pages. If the run fails at an uninstall check, read the job log in the Actions tab.

## App-menu launcher

From the `desktop` folder, after `npm run dist`, install an app-menu entry with the real icon:

```sh
bash install-launcher.sh
```

This writes `~/.local/share/applications/chezburber.desktop` and copies the icon to `~/.local/share/icons/hicolor/512x512/apps/chezburber.png`. The entry starts the unpacked build (`dist/linux-unpacked/chezburber`), or the AppImage if the unpacked build is missing. No terminal opens. The launcher is for Linux only.

Remove the entry again with:

```sh
bash install-launcher.sh --uninstall
```
