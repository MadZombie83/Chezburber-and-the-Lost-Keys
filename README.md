# Chezburber and the Lost Keys

Developed by **Chezburber Studios**. Support: **chezburbermerch@gmail.com**.

A keyboard-first typing adventure with six routes, 21 lessons and an offline desktop app. No accounts or server are required.

[Full feature list](FEATURES.md) · [Screenshot gallery](SCREENSHOTS.md) · [Current Help](LostKeys-Help-12.5.0.md) · [Latest release 12.5.0](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.5.0)

[![Chezburber and the Lost Keys title screen](docs/screenshots/12.5.0/01-title-fresh.png)](SCREENSHOTS.md)

## Download

The latest published packages are on the [12.5.0 GitHub release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.5.0):

- **Windows MSI:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`
- **Windows setup program:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`
- **Windows zip:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`
- **Linux AppImage:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`
- **Linux Flatpak bundle:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak`
- **Linux Debian package:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb` (Debian, Ubuntu and the ChromeOS Linux container)
- **Chromebook package:** `Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` (standalone game for Chrome, plus Chromebook notes)
- **macOS universal DMG:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg`
- **macOS universal zip:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.zip`
- **Checksums:** `SHA256SUMS.txt` covers all the files above. The release files match this checksum file.

The 12.5.0 packages were rebuilt on 2026-12-26. They include the settings gear in the title panel corner and game header, the pause **Options** entry, grouped Options and header layout fixes. Player saves stay. The published release files come from workflow run `51896598794` and match `SHA256SUMS.txt`.

The MSI uses Windows Installer rollback on a failed install. The setup backs up the current installation before an upgrade and restores the old files, shortcuts and uninstall entry if the new version fails. If a restore step also fails, setup keeps the restored files or the backup for recovery, exits with code 2 and does not report that the previous version was restored. Both installers keep player saves on uninstall. The Windows packages are checked on real Windows runners. The Linux AppImage, Flatpak bundle and Debian package are checked on an Ubuntu runner. The macOS universal DMG and zip are checked on a macOS runner. Linux AppImage and unpacked packages for 12.4.0 remain on the [12.4.0 release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.4.0).

## Play

Build the standalone edition, then open `LostKeys.html` in a modern browser:

```sh
python3 build.py
```

The standalone edition embeds the supplied Chezburber and Nuggy reference artwork and runs offline. The Crew menu changes the active runner. Lessons opens any route. Use Esc to pause. On the title screen, **Play** starts the guided tutorial film for a brand-new player or continues Today’s practice for a returning player. **Explore** opens Keycap Kingdom after the first route. Open **Options** from the gear in the title panel corner, the gear in the game header between ♫ and pause, or the pause dialog. Options shows **Settings** first (Music & sound, Typing pace, Letter-friendly font, Left-handed finger guide, Adult controls), then **Destinations** (Rewards, Typing tutorial, Posture & hand placement, Lessons, Builder’s Workshop, Sibling Race, Change runner, Parent dashboard, Delete, Exit). Opening Options during a run freezes the trail clock; Esc closes it. **Sibling Race** in Options or Lessons is a two-player, one-keyboard race. On wide screens the gear shows an **Options** label; below 640px it is icon-only. The pace auto-suggestion is the default path after clean wins or repeated losses; manual pace choice lives in **Options → Typing pace**. If an earlier 12.5.0 build saved a broken pace, the game resets it to 6 WPM and shows a one-time note. **About** shows the game version. Options also has a per-profile letter-friendly font and a left-handed mirrored finger guide. Read the text across the top of the screen. Press Space when the gold highlight is blank. Each correct keystroke moves the runner one tile. At five characters per word, the scrolling rate is WPM / 12 tiles per second. Four tiles of initial lead give eight seconds at 6 WPM. Incorrect taps cost time and accuracy. Accuracy and streaks lead results and reports; WPM is secondary in results and prominent in the Parent dashboard and report. Best route accuracy and runner choice use browser storage when available.

## License

Lost Keys-original code and materials are **source-available proprietary software**, not open source. Personal, household and classroom use is free. Redistribution, resale, rebranding and offering paid hosted services require separate permission. See [LICENSE.txt](LICENSE.txt). Third-party components and supplied artwork remain under their own terms.

## Current version

Current source: **12.5.0**. Build the current standalone HTML with `python3 build.py` and rebuild desktop packages in `desktop/dist` with `npm run dist`, `npm run dist:linux`, `npm run dist:win` or, on macOS, `npm run dist:mac` in `desktop`. The latest published release is [12.5.0](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.5.0). The public 12.4.0 Windows zip passed the native packaged-app check on Windows Server 2022 and 2025. The 12.5.0 Windows MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. The Windows checks cover MSI install rollback, restore of a failed setup upgrade and a forced restore failure that exits with code 2, shows no success message and keeps recovery files. The Linux AppImage, Flatpak bundle and Debian package passed the packaged-app check on an Ubuntu runner. The macOS universal DMG and zip passed the packaged-app check on a macOS runner. A home Windows 10 or 11 PC, a physical Chromebook and a physical Mac were not tested. This repository contains the local Classroom boundary only; it does not include a hosted classroom edition with teacher accounts or a class server. See [CHANGELOG.md](CHANGELOG.md) and [LostKeys-Help-12.5.0.md](LostKeys-Help-12.5.0.md).

## Questions and bug reports

Use [Discussions](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/discussions) for setup questions and feedback, and [Issues](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/issues/new/choose) for reproducible bugs. Start with [Support](SUPPORT.md). Never post saved data, player export files, PINs, private names or credentials. Report suspected security problems privately using [Security](SECURITY.md).

## Desktop game

The `desktop` folder wraps the same standalone game in a desktop window with its own icon, full-screen toggle and local save folder. It needs no browser and no network. From the game root:

```sh
python3 build.py
cd desktop
npm install
npm start
```

To build the installable game:

```sh
cd desktop
npm run dist
```

This writes `desktop/dist/linux-unpacked/chezburber` and `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`. To add the game to your app menu with its real icon, run `bash desktop/install-launcher.sh`. Use `bash desktop/install-launcher.sh --uninstall` to remove it. The desktop window starts full screen. `F11` toggles full screen and `Ctrl+Q` quits. All other keys, including `Esc`, go to the game. In the certificate preview, **Print…** opens the system print dialog, **Save as PDF…** saves a one-page PDF (the game suggests a name in your documents folder), and **Close** or `Esc` returns to the report. One dialog is open at a time. See `desktop/README.md` for details.

To build the other desktop packages:

```sh
cd desktop
npm run dist:linux   # Linux AppImage, Flatpak bundle, Debian package and unpacked folder
npm run dist:flatpak # Linux Flatpak bundle only (needs flatpak-builder and runtime 25.08)
npm run dist:deb     # Linux Debian package only
npm run dist:win     # Windows setup .exe, MSI and portable .zip
npm run dist:mac     # macOS universal DMG and zip (run on macOS)
npm run dist:all     # Linux AppImage, unpacked folder, Windows MSI, setup and zip
```

From the game root, `python3 scripts/build-chromebook-package.py` writes `desktop/dist/Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` with the standalone game and Chromebook notes. `bash Build-Packages.sh --target linux` builds the Linux packages and Chromebook zip, and `--target mac` builds the macOS packages.

## Platforms

The game needs a physical keyboard. The standalone `LostKeys.html` works offline from a local file in Chrome or Chromium on Linux, Windows and Chromebooks. It makes no network requests.

- **Linux:** `desktop/dist/linux-unpacked/chezburber`, the AppImage, the Flatpak bundle and the Debian package. The AppImage, Flatpak bundle and extracted Debian package pass the packaged app check under Xvfb on an Ubuntu runner (title, PIN, Classroom boundary, keyboard input, certificate preview, exit and restart persistence). Install the Flatpak with `flatpak install --user ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak` and run `flatpak run com.chezburber.lostkeys`; install the Debian package with `sudo apt install ./Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb`. The Flatpak bundle is not signed with a repository key.
- **Windows:** The public 12.4.0 zip passes `desktop/app-check.cjs` on real GitHub Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup (`Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`) and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. Checks cover silent MSI install, uninstall with saves kept, failed-install rollback and cleanup; silent setup install, failed-upgrade rollback of old files, shortcuts and uninstall entry, a forced restore failure that exits with code 2, shows no success message and keeps recovery files, successful reinstall, uninstall with saves kept, and shortcut removal. A Windows upgrade check also saves a bad pace with the public 12.4.0 build, upgrades it with the rebuilt 12.5.0 setup and confirms that the save stays, the pace heals to 6 WPM and the reset note shows once. A physical Windows 10 or 11 home PC was not available. The packages are not code-signed, so Windows can show a SmartScreen or unknown-publisher warning. See [desktop/README.md](desktop/README.md) to sign with your own certificate and to verify the SHA-256 checksum.
- **macOS:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg` and `.zip` support Intel and Apple silicon. Both pass `desktop/app-check.cjs` on a macOS runner. The app is ad-hoc signed only, not Developer ID signed or notarized, so macOS Gatekeeper can warn; right-click the app and choose Open, or allow it in System Settings > Privacy & Security. No Apple certificate is included. A physical Mac with a home user account was not tested.
- **Chromebooks:** `Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` contains `LostKeys.html` for Chrome and notes for the ChromeOS Linux container. Chromebooks can also install the Debian package in the Linux development container. Chrome's file:// saving and keyboard input were tested on Linux; a physical Chromebook was not available.

## Development
Edit index.html, art.js, hands.js, crew.js, game.js and the other source files. Run `python3 build.py` to regenerate the standalone edition and `desktop/app/LostKeys.html`.

Core checks (no browser needed):

```sh
node check.cjs          # game rules, lessons, saves, profiles, rewards, kingdom, Today's practice
node docs-check.cjs     # version strings, Help link, package names, release run and screenshots agree
node lock-check.cjs     # parent PIN, lockout, PIN gates and Classroom edition boundary
node stress.cjs         # corrupt saves, long sessions, blocked storage, many players, import fuzz
node audio-check.cjs    # soundtrack and sound playback
node export.cjs         # MIDI export
node desktop/pdf-check.cjs
```

Real-browser and packaged-app checks (need Node 22+ and Chrome/Chromium; set `CHROME` if needed):

```sh
node layout-check.cjs                  # 320 layout cases for daily reward messages
node browser-check.cjs                 # Chrome: PIN/Classroom flows, real keyboard practice, 7 window sizes, offline and stress
SHOTS=screenshots node browser-check.cjs   # also saves key PIN/Classroom screenshots
node desktop/app-check.cjs             # packaged desktop app: Linux under xvfb-run, Windows and macOS natively; pass an AppImage path to test it too
```

`test.py` is the older optional Playwright check for environments where Playwright is installed. Browser checks above use the system Chrome directly and need no Python packages.

## Campaign
Chezburber, Kernel Stix and Nuggy are available at the start. Each of the six routes unlocks its own companion. Select any portrait in Crew to inspect its ability and unlock condition. All abilities trigger automatically. Progress and selected runner use the existing lostkeys1 browser storage key. Previous route scores unlock companions wherever that browser storage is still accessible. Local downloads opened at a new path may get a separate save.

| Companion | Route | Power |
| --- | --- | --- |
| Rivet | Gearworks | Repairs two tiles once per run |
| Tumble | Tumbling Dunes | Gains a tile on alternating hands |
| Wisp | Lantern Peak | Briefly slows scrolling after an error |
| Bramble | Rootlight Grove | Pauses scrolling every eight keys |
| Zella | Tidepool Port | Gains two tiles on Space |
| Professor Clack | The Last Key | Pauses scrolling halfway through |

## Scope
The game is designed for devices with a physical keyboard. On-screen keys and touch input remain as an aid, but touch devices are not a target platform; any tablet release will require a keyboard. The game renders animated block characters in a side view. The illustrated US QWERTY finger guide sits below the keyboard, highlights assigned fingers and can be hidden. It cannot detect actual finger placement. A single runner is active at a time. No network or voice services are used.

## MIDI edition
Use the music note in the header to adjust soundtrack volume or toggle typing sounds separately. Music begins on first interaction and pauses in menus. The title screen has its own original looping tune. Each route has an original looping tune. The classroom has its own theme. Success and retry cues play once. The levels still move at the selected typing pace regardless of music tempo. Five upcoming letter blocks mark the path. The gold block is the next keystroke.

Soundtrack contains ten standard type-0 General MIDI files. The browser generates these same bytes from the score in midi.js, decodes them locally and plays the result with a small FM synth. An external MIDI player will use its own instrument bank. Edit the score in midi.js and run node export.cjs to refresh the files, then python3 build.py to refresh the game. Run node audio-check.cjs to test playback state with a mock audio device. No external sound fonts, network or MIDI hardware are needed.

## Adventure edition

Choose Adventure from typing school. Read the dialogue with Next or Enter, or jump to play with Skip scene. The road moves during the run, including during fights. Each gold key advances your runner, and during fights it also hits the enemy. Missing or taking too long can cost ground. A clean fight temporarily stops the road. Jumps and lifts follow typing automatically. Defeat the three shields on The Last Key and recover all six keys for the group ending.

See [CHANGELOG.md](CHANGELOG.md) for the change history.

## Builder’s Workshop
Select Build or Lessons → Builder’s Workshop. Choose a project and a displayed time and speed. Each countdown uses the whole seconds available at its target WPM, rounded down so the deadline is visible from the start. The first attempted character starts the clock. Match the case, punctuation and spaces. Use Shift for each capital (on the on-screen keyboard, tap Shift first). Mistakes affect accuracy and time, but never remove blocks. Pause with Esc. A timed result uses five correct characters per word. The clock stops on completion or expiration. Finish the entire paragraph before time runs out and meet the displayed WPM target. Speed is checked before rounding. Missing either goal ends the attempt without unlocking the model; retry or choose a longer time. Existing unlocks are preserved.

Open Build, choose a completed project, and select View completed build to see it again. Best results and finished models use local browser storage. Changing browsers or switching to a different local file path can affect access to those records. Current partial attempts are kept in memory only.

## Keycap Kingdom

Open Kingdom in the lower controls, or select Lessons → Keycap Kingdom. The game pauses while you explore. Select an island with a tap or arrow keys, then choose Visit or press Enter on the map. Select a locked island to see which lesson restores it. Exiting the map returns to the previous activity. Starting a different lesson replaces the current attempt.

The six campaign routes, three paragraph projects and full typing school each add one landmark. Existing campaign scores and completed projects count if the browser can read them. Older versions did not record typing school completion separately. The personal plot starts with 40 blocks, plus 10 per restored landmark and 1 for every 5 correct keys typed in this edition.

Choose My plot → Build here. Select a color and tap the top surface of a square or stack. Turn the plot to reach hidden squares. The keyboard alternative uses arrows, Space or Enter to place, and Delete or Backspace to reclaim. Choose the Remove tool to reclaim with taps. Undo reverses the last edit from this session. The plot is 9 × 9 and each stack can reach 10 blocks.

The plot, letter count and school award are stored locally in lostkeys.kingdom.1. Keep the same browser, origin and local path for the best chance of retaining progress. Private browsing, clearing site data or switching devices can lose progress. The kingdom is a local island map with animated travel between destinations.

## Posture and hands

For a brand-new player, **Play** opens the posture and hand film as chapter 1 of the typing tutorial. Later, open it from **Options → Posture & hand placement**, Lessons or Posture & hands in typing school. The 63-second film includes written cues, chapter selection, replay and a text alternative. Start typing school starts fresh at F and J; Back returns to where the film was opened. The game cannot check a child's posture.

The seated position follows OSHA's computer workstation guidance at https://www.osha.gov/etools/computer-workstations/positions and https://www.osha.gov/etools/computer-workstations/components/keyboards. Adjust the setup for the child's comfort.

## Family profiles

Select Players under the game logo. Rename Player 1 to keep your existing progress. Choose Add player, enter a nickname, then select the new player. After you add a second player, the game offers a player chooser on startup. The check mark shows the current player.

Each profile remembers its runner, route scores, unlocks, finished projects, workshop scores, typing school completion, kingdom, hand guide setting, pace and music volume. Changing players ends an unfinished attempt. Profiles are local and anyone using the same browser can select them. Use the same browser and file path to keep access to local saves. Clearing site data removes profiles.

## Parent PIN and Classroom edition

The first time you open **Parent dashboard** or **Delete player or saved data**, the game asks you to create a parent or teacher PIN (4 to 8 digits). The PIN is stored as a salted hash in `lostkeys.parent.pin.1`; the plain PIN is never saved. Five wrong tries lock entry for 20 seconds. Wrong tries and the lockout persist across page reloads. If the PIN record is damaged, the protected screens stay closed and explain how to reset by clearing site data.

The PIN protects:

- **Parent dashboard** (Options from the title or header gear or the pause dialog, the Lessons map, or the Practice menu). Each player's report opens from here; a report for another player also asks for the PIN and is read only.
- **Delete player or saved data** and **Erase everything**. Deleting players, resetting Player 1 or erasing all saves asks for the PIN first. Erase everything keeps the PIN and Classroom edition setting.
- **Adult controls** in Options (title gear, header gear or pause). Behind the PIN, a parent or teacher can switch **Classroom edition** on or off, open the dashboard or delete data without entering the PIN a second time.

**Classroom edition** is off by default. When it is on, student-facing Options, Players, Lessons map and Practice menu entries hide **Parent dashboard** and **Delete player or saved data**. Direct calls to those functions still ask for the PIN, so a student cannot delete their own or another student's saved data or analytics through the student screens. The toggle and all Classroom text stay behind the PIN. The PIN and Classroom setting survive profile deletion and are not included in player export files.

This is the local Classroom edition boundary only. A hosted classroom edition with teacher accounts and a class server is not included.

## Practice with Chezburber

Select Practice from typing school or use Lessons → Practice with Chezburber. The 21 lessons are grouped into six stages on US QWERTY:

| Stage | Lessons | Focus |
| --- | --- | --- |
| Beginner | 3 | Posture, home row and finger placement |
| Apprentice | 4 | Upper and lower rows |
| Explorer | 4 | Complete words and sentences |
| Adventurer | 4 | Capitals, punctuation and numbers |
| Architect | 3 | Longer paragraphs (use Builder’s Workshop for timed paragraphs) |
| Master | 3 | Advanced passages and endurance |

The first twelve lessons keep their original order and names, so stars from older saves stay valid. Each lesson earns a star at 90% accuracy. **Today’s practice** is the daily session. It has three short parts: a warm-up on weak keys and pairs, the next stage lesson, and a review passage from an earlier stage that uses current weak keys. Start it from **Continue**, **Play** on the title page for a returning player, the first item in the Practice menu, or **Start Today’s practice** on the Rewards daily challenge card. A short dialog opens between parts. The lesson part earns stars and saves the next lesson. The Practice menu still lists every lesson under its stage heading with a star or best score. Personal practice chooses up to three keys and two letter pairs based on recent errors and slow responses. It stays untimed.

Mastery lasts over several days. A key is **mastered** after three separate days with at least six attempts and 90% accuracy or better each day, while it is not weak now. **Under review** lists current weak keys and the letters of weak pairs. A mastered key returns to review if it becomes weak. The Progress report and Parent dashboard show mastered and under review keys. Mastery is saved per player in `tutor.1` and included in Export/Import.

Open Lessons → Progress report for the active player, or Lessons → Parent dashboard to compare every player on the device. The dashboard lists each player's stars, routes, active practice time, accuracy, last practice date, mastered and under review keys, and recommended next lesson. Select a player to open their report; a report for another player is read only. A report shows stage progress, accuracy by expected key on a keyboard-shaped heatmap, dated WPM and accuracy charts, recent and partial results, average response intervals for focus keys and estimated active time. Pauses and intervals over 15 seconds are excluded from the active total. Short samples can vary greatly. The game cannot sense which finger was actually used. After earning all twelve core stars, use Print certificate. When a whole stage is complete, the report also offers Print <Stage> certificate. In the desktop app, a certificate opens in a preview with **Print…**, **Save as PDF…** and **Close**.

New statistics start when this version is first played. Existing achievements are preserved. Use the same file name, location and browser for local progress.
