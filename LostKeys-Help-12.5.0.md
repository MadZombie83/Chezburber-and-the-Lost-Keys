# Chezburber and the Lost Keys — Help (12.5.0)

This is the Help for the **12.5.0** source. See [README](README.md) for development and test commands.

## Download

The latest published packages are on the [12.5.0 GitHub release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.5.0). The 12.5.0 packages were rebuilt on 2026-12-26 with the settings gear described under Start and controls. The 12.5.0 download files are:

- **Windows MSI:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.msi`
- **Windows setup program:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64-setup.exe`
- **Windows zip:** `Chezburber-and-the-Lost-Keys-12.5.0-win-x64.zip`
- **Linux AppImage:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage`
- **Linux Flatpak bundle:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak`
- **Linux Debian package:** `Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb` (Debian, Ubuntu and the ChromeOS Linux container)
- **Chromebook package:** `Chezburber-and-the-Lost-Keys-12.5.0-chromebook.zip` (standalone game for Chrome and Chromebook notes)
- **macOS universal DMG:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.dmg`
- **macOS universal zip:** `Chezburber-and-the-Lost-Keys-12.5.0-mac-universal.zip`
- **Checksums:** `SHA256SUMS.txt`

The MSI uses Windows Installer rollback. If an MSI install fails, Windows Installer removes the changes from the failed install. A newer MSI blocks an older MSI; to go back to an older version, uninstall the newer MSI, then install the older MSI. Player saves stay. The setup program backs up the current installation before an upgrade. If the new version fails, setup restores the previous files, shortcuts and uninstall entry. If a restore step also fails, setup keeps the restored files or the backup for recovery, exits with code 2 and does not report that the previous version was restored. To go back to an older setup version, run the older setup program. Both installers keep player saves on uninstall. Build the standalone HTML with `python3 build.py` (see below); Linux packages for 12.4.0 remain on the [12.4.0 release](https://github.com/MadZombie83/Chezburber-and-the-Lost-Keys/releases/tag/12.4.0). The public 12.4.0 Windows zip passes the packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. The Linux AppImage, Flatpak bundle and Debian package pass the packaged-app check on an Ubuntu runner. The macOS universal DMG and zip pass the packaged-app check on a macOS runner. A home Windows 10 or 11 PC, a physical Chromebook and a physical Mac were not tested. The Windows packages are not code-signed, so Windows can show a SmartScreen warning. The macOS app is ad-hoc signed and not Developer ID signed or notarized, so Gatekeeper can warn. To build from source or sign your own packages, see [Desktop app and print/PDF](#desktop-app-and-printpdf) below and [desktop/README.md](desktop/README.md).

## Start and controls

Build the standalone game with `python3 build.py`, then open `LostKeys.html` in a modern browser. It runs offline and needs no account or server.

The desktop app starts full screen. `F11` toggles full screen and remembers the choice; `Ctrl+Q` quits. All other keys go to the game.

The title page has one main door. **Play** is the big gold button. For a brand-new player it opens the guided tutorial flow with the posture and hand film as **Chapter 1 of 2**; choose **Start typing school** for chapter 2 or **Back to title**. For a returning player, **Play** continues Today’s practice and shows the next route and stage under the button (for example “Continue · Tumbling Dunes · Beginner”); it does not show WPM. **Explore** sits below Play: it is greyed with “Finish your first route to explore” until one route is complete, then becomes active and opens Keycap Kingdom. **Players** and **About** stay as the small utility row, and the gear in the title panel corner opens **Options**. The same gear sits in the game header between ♫ and pause, and the pause dialog (Esc) also lists **Options**, **Main menu** and **Exit game**. On wide screens the gear shows an **Options** label; below 640px it is icon-only, with a tooltip and `aria-label="Options"`. Opening Options during a run freezes the trail clock like pause, and Esc closes it. No new keyboard shortcut was added. **About** shows the game version. Options also lists **Typing tutorial** and **Posture & hand placement**, so previous destinations remain within two clicks.

Read the text across the top of the screen. The gold block is the next keystroke; press Space when the gold highlight is blank. Each correct keystroke moves the runner one tile. At five characters per word, the scrolling rate is WPM / 12 tiles per second. Four tiles of initial lead give eight seconds at 6 WPM. Incorrect taps cost time and accuracy. On-screen keys and touch input are aids; a physical keyboard is required.

## Typing school and Today's practice

The 21 lessons are grouped into six stages on US QWERTY:

| Stage | Lessons | Focus |
| --- | --- | --- |
| Beginner | 3 | Posture, home row and finger placement |
| Apprentice | 4 | Upper and lower rows |
| Explorer | 4 | Complete words and sentences |
| Adventurer | 4 | Capitals, punctuation and numbers |
| Architect | 3 | Longer paragraphs (use Builder's Workshop for timed paragraphs) |
| Master | 3 | Advanced passages and endurance |

Open **Lessons → Practice with Chezburber** or choose Practice from typing school. Each lesson earns a star at 90% accuracy or better (unchanged in 12.5.0). The first twelve lessons keep their original order and names, so older stars stay valid. Lesson, warm-up and Today’s practice result screens lead with a large accuracy card, clean-run label at 100% and best streak; correct keys and WPM are a small secondary line. Stars and route unlocks keep their existing rules.

**Today's practice** is the daily session. It has three parts: a warm-up on weak keys and pairs, the next stage lesson and a review passage from an earlier stage that uses current weak keys. Start it from **Continue**, **Play** on the title page for a returning player, the first item in the Practice menu, or **Start Today's practice** on the Rewards daily challenge card. A short dialog opens between parts. The lesson part earns stars and saves the next lesson.

**Personal practice** chooses up to three keys and two letter pairs from recent errors and slow responses. It stays untimed and mixes easy successes with new words and sentences.

A key is **mastered** after three separate days with at least six attempts and 90% accuracy or better each day, while it is not weak now. **Under review** lists current weak keys and the letters of weak pairs. A mastered key returns to review if it becomes weak. Mastery is saved per player in `tutor.1` and included in Export/Import.

## Reports, certificates and Parent dashboard

Open **Lessons → Progress report** for the active player, or **Lessons → Parent dashboard** to compare every player on the device. The dashboard lists stars, routes, active practice time, accuracy, WPM average and best, last practice date, mastered and under review keys and the recommended next lesson. Select a player to open a report; a report for another player is read only. The dashboard copy and rows keep WPM visible for adults alongside accuracy.

A report shows stage progress, mastery, accuracy by expected key on a keyboard-shaped heatmap, the dated **Accuracy chart** first and a visually secondary **WPM chart** below it, a Typing speed summary line with average and best WPM, accuracy-first completed result rows with WPM on a separate secondary line, partial results, average response intervals for focus keys and estimated active time. Text alternatives say “(secondary to accuracy)” for the WPM chart. Pauses and intervals over 15 seconds are excluded from active time. Short samples can vary greatly. The game cannot sense which finger was used.

After earning all twelve core stars, use **Print certificate**. When a whole stage is complete, the report also offers **Print &lt;Stage&gt; certificate**. In the desktop app a certificate opens in a preview with **Print…**, **Save as PDF…** and **Close**. In a normal browser tab, Print certificate opens the browser print dialog. New statistics start when this version is first played; existing achievements are preserved.

## Sibling Race

Choose **Sibling Race** in **Options** (title gear, header gear or pause) or the Lessons map. It is labelled “Two players · One keyboard”. Two runners share one keyboard and one passage, each in their own lane with the same lead and scroll rules as Adventure.

- The left racer types left-half keys (F-side: Q A Z W S X E D C R F V T G B). The right racer types right-half keys (J-side: Y H N U J M I K O L P and the right-hand punctuation keys). Spaces and other neutral keys do nothing.
- Each racer types the letters of the shared passage that belong to their half. All three race passages have equal left and right key counts. A key counts only on its own half: a wrong-half key does nothing at all, so reaching across cannot cheat or grief. A wrong own-half key only resets that racer’s streak and lowers their accuracy; it costs no ground.
- The first runner to type every own-half key reaches the key and wins. If the scroll catches both runners before either finishes, the race ends with no winner and both are celebrated.
- Results show big accuracy and best streak for both racers, with correct keys and WPM as small secondary stats, and copy that celebrates both runners without loser-shaming.
- Setup lets each side pick a runner from Crew art and a named player or Guest. With two named players the race uses the lower of their two stages (Beginner, Explorer or Master text). With a guest, a Beginner / Explorer / Master picker is shown.
- Guest races work without creating a profile and never change profiles, lesson mastery, rewards or any save. Race history and key practice stats are recorded only when both racers are two different named players and **Record race** is switched On; **Race again** resets the same setup. Esc pauses both runners. Reduced motion removes bob/hop motion and freezes lane decoration; sound follows the music and sound settings.

## Options and accessibility

Open **Options** from the gear in the title panel corner, the gear in the game header between ♫ and pause, or **Options** in the pause dialog. It is grouped with **Settings** first (Music & sound, Typing pace, Letter-friendly font, Left-handed finger guide, Adult controls), then **Destinations** (Rewards & wardrobe, Typing tutorial, Posture & hand placement, Lessons & routes, Keycap Kingdom when available, Builder’s Workshop, Sibling Race, Change runner, Parent dashboard, Delete player or saved data, Exit game).

- **Typing pace**: manual starting pace for parents and teachers (6, 12, 18, 24, 36 or 48 WPM). The play screen no longer shows a speed select. Pace suggestions appear automatically as the first focused result button after clean wins or repeated losses: **Use suggested pace · <speed> WPM**. Accepting it sets and saves the new pace and restarts the activity. If a save from an earlier 12.5.0 build holds a broken pace, the game resets the pace to 6 WPM, saves that value and shows a one-time **Typing pace reset** note with a shortcut to **Typing pace**. Players who picked a faster pace before the fix must pick their pace again.
- **Letter-friendly font**: per-profile option that turns on `body.easyread`, a local dyslexia-friendly font stack (Atkinson Hyperlegible, OpenDyslexic, Lexend, Verdana, Tahoma — no network fonts), and wider letter and word spacing in reading texts, hints, dialogs and reports. Off by default.
- **Left-handed finger guide**: per-profile option that mirrors the hand guide, swapping the hands, finger labels and active cue left-to-right while keeping labels readable. Off by default.

Both preferences save per profile and load at the next start. Existing saves without them keep the standard font and guide.

## Parent PIN and Classroom edition

The first time you open **Parent dashboard** or **Delete player or saved data**, the game asks you to create a parent or teacher PIN (4 to 8 digits). The PIN is stored as a salted hash in `lostkeys.parent.pin.1`; the plain PIN is never saved. Five wrong tries lock entry for 20 seconds. Wrong tries and the lockout persist across page reloads. A successful unlock clears the lockout. If the PIN or lock record is damaged, protected screens stay closed and explain how to reset by clearing site data.

The PIN protects Parent dashboard, reports for another player (read only), **Delete player or saved data**, resetting Player 1 and **Erase everything**. Erase everything keeps the PIN and Classroom edition setting. Unlocked owner access lasts 5 minutes.

**Adult controls** in **Options** (title gear, header gear or pause) stays behind the PIN. It opens the Parent dashboard or delete list without asking again and switches **Classroom edition** on or off. Classroom edition is off by default and is saved in `lostkeys.classroom.1`.

When Classroom edition is on, student-facing Options, Players, Lessons map and Practice menu entries hide **Parent dashboard** and **Delete player or saved data**. Direct calls to those functions still ask for the PIN. The toggle and Classroom text stay behind the PIN. This is the local device boundary only; a hosted classroom edition with teacher accounts and a class server is not included.

![Adult controls with Classroom edition on](docs/screenshots/12.5.0/12-classroom-adult-controls.png)

![Student Options in Classroom edition](docs/screenshots/12.5.0/13-classroom-student-options.png)

More screens are in [SCREENSHOTS.md](SCREENSHOTS.md).

## Adventure

Choose **Adventure** from typing school. Read dialogue with Next or Enter, or jump to play with **Skip scene**. The road moves during the run, including during fights. Each gold key advances the runner, and during fights it also hits the enemy. Missing or taking too long can cost ground. A clean fight temporarily stops the road. Jumps and lifts follow typing automatically. Defeat the three shields on The Last Key and recover all six keys for the group ending.

## Builder's Workshop

Select **Build** or **Lessons → Builder's Workshop**. Choose a project and a displayed time and speed. Each countdown uses the whole seconds available at its target WPM, rounded down so the deadline is visible from the start. The first attempted character starts the clock. Match the case, punctuation and spaces; use Shift for each capital (on the on-screen keyboard, tap Shift first). Mistakes affect accuracy and time, but never remove blocks. Pause with Esc.

A timed result uses five correct characters per word. The clock stops on completion or expiration. Finish the entire paragraph before time runs out and meet the displayed WPM target. Speed is checked before rounding. Missing either goal ends the attempt without unlocking the model; retry or choose a longer time. Existing unlocks are preserved. Open Build, choose a completed project and select **View completed build** to see it again. Partial attempts stay in memory only.

## Keycap Kingdom

Open **Kingdom** in the lower controls, or select **Lessons → Keycap Kingdom**. The game pauses while you explore. Select an island with a tap or arrow keys, then choose **Visit** or press Enter on the map. Select a locked island to see which lesson restores it. Exiting the map returns to the previous activity. Starting a different lesson replaces the current attempt.

The six routes, three paragraph projects and full typing school each add one landmark. Existing campaign scores and completed projects count if the browser can read them. The personal plot starts with 40 blocks, plus 10 per restored landmark and 1 for every 5 correct keys typed in this edition.

Choose **My plot → Build here**. Select a color and tap the top surface of a square or stack. Turn the plot to reach hidden squares. The keyboard alternative uses arrows, Space or Enter to place, and Delete or Backspace to reclaim. Choose the Remove tool to reclaim with taps. **Undo** reverses the last edit from this session. The plot is 9 × 9 and each stack can reach 10 blocks. The plot, letter count and school award are stored in `lostkeys.kingdom.1`.

Completed Pine Hollow Cabin, Beacon Bay and Cloudkeep Castle detail views show **Enter cabin / Enter bay / Enter castle**. Inside, arrow keys choose hotspots and Enter acts; taps work on hotspots. **Exit to island** returns to the island detail view. A workbench offers a short typing task while keys are kept separate from navigation; Esc stops the task. First completion records a stable claim ID; repeats pay nothing extra. Interior treasure chests award the three interior treasures once each.

## Crew and companions

Chezburber, Kernel Stix and Nuggy are available at the start. Each of the six routes unlocks its own companion. Select any portrait in **Crew** to inspect its ability and unlock condition. All abilities trigger automatically. Progress and selected runner use browser storage.

| Companion | Route | Power |
| --- | --- | --- |
| Rivet | Gearworks | Repairs two tiles once per run |
| Tumble | Tumbling Dunes | Gains a tile on alternating hands |
| Wisp | Lantern Peak | Briefly slows scrolling after an error |
| Bramble | Rootlight Grove | Pauses scrolling every eight keys |
| Zella | Tidepool Port | Gains two tiles on Space |
| Professor Clack | The Last Key | Pauses scrolling halfway through |

## Rewards, wardrobe and seasons

Open **Rewards** for the daily challenge, hidden treasure clues, season and reduced-motion controls. The daily target scales with progress: 30, 70 or 120 correct keys. Retries are allowed, and the reward is recorded once per player per date. Missed days cost nothing.

Nine hidden treasures are tied to first key, a clean boss, a punctuation lesson star, a 100% scrolling run, Pine Hollow Cabin, twelve stars and the three interior discoveries. Repeats are harmless.

Choose a wardrobe item in Crew: None, Scarf, Hat or Backpack. Previews update all nine runner portraits; accessories do not change abilities or IDs. Seasonal scenery (Year-round, Winter, Spring, Summer, Autumn) is decorative only. Reduced-motion option is saved with rewards.

## Posture and hands

For a brand-new player, **Play** on the title page opens the film as **Typing tutorial · Posture & hand placement** (chapter 1 of 2). Choose **Start typing school** or **Back to title**. Later, open it from **Options → Posture & hand placement**, **Lessons → Posture & hand placement**, or **Posture & hands** in typing school. The 63-second film includes written cues, chapter selection, replay, captions/transcript and an optional Narration button. In the later dialogs, **Start typing school** starts fresh at F and J and **Back** returns to where the film was opened. The game cannot check a child's posture. Adjust the setup for the child's comfort. The educational guidance follows OSHA computer workstation advice.

## Players, export and import

Select **Players** under the game logo. Rename Player 1 to keep existing progress. Choose **Add player**, enter a nickname, then select the new player. After a second player exists, the game offers a chooser on startup; the check mark shows the current player. Changing players ends an unfinished attempt.

Use **Export player** to save the selected player's progress as versioned JSON (`format: lostkeys-player`, version 1). Use **Import player** to load one. Import preview shows nickname, routes, stars and builds; duplicate names ask for a distinct nickname. Import validates before writing, creates a fresh player ID, verifies every record and rolls back only the new records on failure. Parent PIN and Classroom edition settings are not exported.

Each profile remembers its runner, route scores, unlocks, finished projects, workshop scores, typing school completion, kingdom, hand guide visibility, letter-friendly font, left-handed mirrored guide, pace, music volume, voice settings and rewards. Font and mirror choices are stored as `easyFont` and `guideLeft` in the player’s `preferences` record (`preferences` for Player 1, `lostkeys.<id>.preferences` for other players) and are included in Export/Import. Profiles are local. Keep the same browser, origin and file path to keep access. Clearing site data removes profiles.

## Sound and voices

Use the music note in the header to adjust soundtrack volume or toggle typing sounds separately. Music begins on first interaction and pauses in menus. The title screen, each route and the classroom have original looping tunes; success and retry cues play once. Levels still move at the selected typing pace regardless of music tempo.

`Soundtrack/` holds ten standard type-0 General MIDI files. The browser generates those bytes from the score in `midi.js`, decodes them locally and plays them with a small FM synth. Optional narration and character voices use device-local speech only (local English voices); there are no network audio requests or recorded voice files. Voices stay silent when muted, when no local voice exists or when speech is unsupported. Voice volume and mute are per player in `voice.1`.

## Desktop app and print/PDF

`desktop` wraps the same standalone game in an Electron window with its own icon, full-screen start, window memory and a local save folder. From the game root, build and run:

```sh
python3 build.py
cd desktop
npm install
npm start
```

Build packages with `bash Build-Packages.sh --target all` from the game root, or `npm run dist`, `npm run dist:linux`, `npm run dist:win`, `npm run dist:mac` or `npm run dist:all` in `desktop`. Output goes to `desktop/dist/`. On Linux, `npm run dist:linux` writes an AppImage, a Flatpak bundle and a Debian package; the Flatpak bundle needs `flatpak-builder` and Freedesktop runtime 25.08. On Windows, `npm run dist:win` writes an MSI, a setup program and a portable zip. The MSI uses Windows Installer rollback on failure. The setup lets you choose the install folder, installs for the current user by default, creates desktop and Start menu shortcuts, backs up the current install before an upgrade and restores it if the new version fails, and adds an uninstaller that keeps player saves. If a setup restore step fails, it keeps the restored files or the backup for recovery, exits with code 2 and does not report success. On a Mac, `npm run dist:mac` writes a universal DMG and zip; the app is ad-hoc signed only and not notarized, so Gatekeeper can warn. Signing Windows packages with your own trusted certificate uses `CSC_LINK` and `CSC_KEY_PASSWORD`; no certificate is included, so unsigned packages can show a SmartScreen warning. A Chromebook zip for Chrome with Chromebook notes is built with `python3 scripts/build-chromebook-package.py`. See [desktop/README.md](desktop/README.md).

The app starts full screen. `F11` toggles full screen, `Ctrl+Q` quits and **Exit game** in Esc pause menus quits through the preload bridge. The window cancels network requests and blocks new windows. Desktop saves live in the app's own profile folder, separate from browser saves. The **Print…** button in a certificate opens the system print dialog; **Save as PDF…** saves a one-page A4 PDF through a save dialog; **Close** or Esc returns to the report. One dialog is open at a time.

## Saves and backups

Browser saves use local browser storage. Desktop saves use the Electron profile folder. Changing browsers, origins or file paths can make existing saves unavailable. Use **Export player** for anything you want to keep, including before clearing browser site data or resetting a PIN. Keep player export files private; they contain learning progress and nicknames, not the parent PIN.

The parent PIN and Classroom setting survive erasing all players and saved data. Clearing browser site data removes everything for that origin and resets the PIN. Erase everything in the game keeps the PIN and Classroom setting.

## Platform limits

- Linux desktop unpacked app, AppImage, Flatpak bundle and Debian package are tested on an Ubuntu runner under Xvfb with isolated profiles. A physical Chromebook and the ChromeOS Linux container were not tested.
- The public Windows 12.4.0 zip passes the packaged-app check on real Windows runners (Windows Server 2022 and 2025). The 12.5.0 MSI, setup and zip passed on Windows Server 2025 in the final run and on Windows Server 2022 in an earlier run. The checks include MSI install, uninstall with the save folder kept, failed-install rollback and cleanup; setup shortcuts, install, failed-upgrade rollback, a forced restore failure that exits with code 2, shows no success message and keeps recovery files, reinstall, uninstall with the save folder kept, and shortcut removal. A home Windows 10 or 11 PC was not tested. Unsigned packages can show a SmartScreen warning.
- The macOS universal DMG and zip pass the packaged-app check on a macOS runner. The app is ad-hoc signed only, not notarized, so Gatekeeper can warn. A physical Mac with a home user account was not tested.
- Chrome file:// play was tested on Linux; the Chromebook zip is built and checked for contents on Ubuntu; a physical Chromebook was not available.
- Touch-only devices are not a target platform. A physical keyboard is required.
- Only the local Classroom edition boundary exists; there is no hosted teacher account system or class server.
- The game is educational entertainment and cannot sense actual finger use or posture.
