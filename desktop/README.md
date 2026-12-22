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
npm run dist:win   # desktop/dist/Chezburber-and-the-Lost-Keys-12.0.0-win-x64.zip
npm run dist:all   # Linux AppImage, unpacked folder and Windows zip
```

The Windows zip uses the same `app/LostKeys.html`, `main.js` and `preload.js`. It was built on Linux but has not been run on a real Windows computer; check it on Windows before release. Wine starts it but its Electron runtime crashes under Wine.

## Controls

- The game starts full screen. `F11` toggles full screen (through the preload bridge), and the choice is remembered for the next start.
- `Ctrl+Q` quits.
- `Esc` opens the pause menu. Choose **Exit game** there to quit.
- All other keys go to the game.

## Offline

The desktop window cancels every network request and blocks new windows. It loads only the local `app/LostKeys.html` file. The game makes no network calls.

## Packaged app check

From the game root, `node desktop/app-check.cjs [path-to-executable]` starts the packaged Linux game with a throwaway config folder and checks the title page, preload bridge, parent PIN setup and lock, Classroom edition student blocks, real keyboard input, certificate preview, **Exit game** and restart persistence. Without a path it checks `dist/linux-unpacked/chezburber`; pass the AppImage path to check that build too (the script sets `APPIMAGE_EXTRACT_AND_RUN=1`). It uses `xvfb-run` when `DISPLAY` is not set and needs Node 22+.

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
