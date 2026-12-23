# Chezburber and the Lost Keys — changelog

Current source version: **12.4.0**. Entries are listed newest first.

## Accessibility extras: letter-friendly font and left-handed finger guide (2026-12-23)
- **Letter-friendly font** option in Options for each profile. It adds `body.easyread`, uses a local dyslexia-friendly font stack (Atkinson Hyperlegible, OpenDyslexic, Lexend, Verdana, Tahoma — no network fonts), and adds letter spacing, word spacing and line height to the reading text, hints, dialogs and reports. The choice is saved per profile in `preferences` as `easyFont` and loads at startup.
- **Left-handed finger guide** option in Options for each profile. It mirrors the hand guide: the two hands, finger labels, active fingertip highlight and cue arrow swap left-to-right while the labels stay readable. The SVG carries `data-mirrored="left"` when active. Saved per profile as `guideLeft` and loads at startup.
- Preferences remain per player: Player 1 keeps `preferences`; other players use `lostkeys.<id>.preferences`. Validation, sanitising, export and import accept `easyFont` and `guideLeft` booleans and reject other types. Existing old preference saves without these fields still load.
- Options now lists **Typing pace**, **Letter-friendly font** and **Left-handed finger guide**; the font and guide toggles reopen Options with their new On/Off notes. Standard font and standard guide remain the defaults.
- Tests: `check.cjs` adds an extras group: both toggles exist in Options; font toggle adds/removes `body.easyread` and saves `easyFont`; guide toggle saves `guideLeft` and changes the SVG cue from the left side (x=123 for F) to the mirrored right side (x=323) with `data-mirrored="left"`; toggles switch back off; a second profile loads its own saved `easyFont`/`guideLeft` at boot while Player 1 preferences stay separate; defaults stay off; export keeps both fields and import rejects a non-boolean value. Real Chrome check toggled both options, confirmed the mirrored guide and font stack, checked Options, Lessons map, report, Practice menu, crew and rewards fit at 1280×720 with the letter-friendly font on, and saved `screenshots/lk-after-options-accessibility.png` and `lk-after-easyread-guide.png`.
- Docs updated: README, FEATURES, SUPPORT, SCREENSHOTS, TESTING-DEMO and Help renamed to `LostKeys-Help-12.4.0.md`; new screenshots copied to `docs/screenshots/12.4.0/`. All five required checks (`node check.cjs`, `lock-check.cjs`, `stress.cjs`, `audio-check.cjs`, `export.cjs`) plus `layout-check.cjs`, `browser-check.cjs`, `desktop/pdf-check.cjs` and `desktop/app-check.cjs` pass against the rebuilt 12.4.0 Linux desktop app.
- Review fixes: tutor and Today’s practice accuracy cards now include WPM on their small secondary line after best streak. A route’s **clean run** label now needs a win, 100% accuracy and all enemies cleared without a hit, so it cannot conflict with the “N clean” count. **Escape** on a race result dialog now returns to the title instead of leaving an ended race active (new `race.finished()` check). A returning player who has lesson progress but no completed route reaches **Keycap Kingdom** in two clicks through Options; fresh players do not see that Options shortcut. The letter-friendly font stack adds Comic Sans MS and Trebuchet MS fallbacks. Audio startup now skips music wake events that fire before the game scripts define their state (`want()` and `refresh()` check whether `mode` exists), so the packaged app cannot throw a startup ReferenceError. README/Help wording updated; the 12.4.0 Linux AppImage, Linux unpacked build and Windows zip were rebuilt in `desktop/dist` (with `SHA256SUMS-12.4.0.txt`). The Windows zip was built on Linux and has not been run on Windows.
- Classroom edition screenshots added: `screenshots/lk-classroom-adult-controls.png`, `lk-classroom-student-options.png`, `lk-classroom-players.png`, `lk-classroom-pin-gate.png`, with copies and captions in `docs/screenshots/12.4.0/` and `SCREENSHOTS.md`. Two images also appear in the Help Parent PIN and Classroom edition section. Captured in real Chrome at 1440×860: owner Adult controls with **Classroom edition · On**, student Options and Players with gated entries hidden, and the **Parent PIN** gate when a student opens Adult controls.

## Accuracy is the hero number, WPM is secondary (2026-12-23)
- Result and celebration screens now show an accuracy stat card above the buttons: a large accuracy percentage, a clean-run label at 100%, and **best streak** (consecutive correct keys). Correct keys and WPM are a small secondary line. This applies to route results, lesson and warm-up parts, Today’s practice parts and the Today’s practice final summary. Sibling Race already shows big accuracy and best streak for both racers with WPM as a small line.
- Result copy now leads with accuracy and best streak; WPM comes after. `okStreak`, `bestStreak` and per-part clean flags are tracked in `game.js` and passed to `learn.js` result screens.
- Stars and unlocks are unchanged: lesson stars still need 90% or better (checked with 88% giving no star and 92% giving a star), route companions still unlock on a route win, and the 90% accuracy copy stays. The title Play button already shows route and stage with no WPM from 12.2.0.
- Pace auto-suggestion is now the default path: when the game proposes a faster pace after clean wins or a slower pace after repeated losses, **Use suggested pace · <speed> WPM** is the first button and receives default focus. The manual **Slow down** button is gone from results. Manual pace choice moved to **Options → Typing pace** for parents and teachers, which sets and saves the player’s starting pace. The in-play speed select is hidden from the play screen (`#speed{display:none}`) but stays in the DOM for saves and tests. **Start at <speed> WPM** in the Ready for the trail dialog still shows the current pace.
- Progress report: the accuracy heatmap, mastery line, key focus lines and the **Accuracy chart** stay primary. The **WPM chart** is still present but now comes after the accuracy chart in a visually secondary box (smaller bars, muted heading, left rule) with text equivalents that say “(secondary to accuracy)”. A **Typing speed** summary line gives average and best WPM for the active filter (or says no WPM is recorded). Completed result rows lead with “<accuracy>% correct” in the accuracy bar and show WPM on a separate secondary line.
- Parent dashboard: each player row keeps stars, routes, active time and accuracy first, then adds **WPM average <n> · best <n>** (or “WPM not recorded yet”), plus the Next recommendation. Dashboard and report copy mention WPM alongside accuracy.
- Builder’s Workshop score and time-up copy now list accuracy before WPM; the timed WPM goal and unlock rule are unchanged.
- Tests: `check.cjs` adds an accuracy-first group: hidden speed select; Options → Typing pace saves 24 WPM; clean route win shows a 100% accuracy card, best streak, clean run and WPM as a small line with accuracy first in copy; 88% gives no star and 92% gives a star; tutor and Today’s practice cards; pace suggestion is the focused first button and applies 18 WPM; no manual Slow down button. Existing report tests now also assert accuracy chart before secondary WPM chart, heatmap before charts, accuracy-first result rows and the WPM summary line; dashboard tests assert WPM average/best. Screenshots: `screenshots/lk-after-title-fresh.png`, `lk-after-title-returning.png`, `lk-after-celebration.png`, `lk-after-report.png`, `lk-after-options.png`.

## Simplified title screen: one obvious door (2026-12-23)
- The title screen now gives one primary decision: a big **▶ Play** button. The old Play now / Typing tutorial / Watch video / Explore grid is gone.
- Fresh players: **Play** opens the guided tutorial flow with the posture and hand film as **Chapter 1 of 2** (title “Typing tutorial · Posture & hand placement”), then the primary button **Start typing school** opens typing school as chapter 2. **Back to title** returns to the title. Returning players: **Play** continues Today’s practice where they left off.
- The Play sublabel no longer advertises typing speed. It shows route and stage instead: fresh players see “Start typing school · Gearworks · Beginner”; returning players see “Continue · <next route> · <stage>” (for example “Continue · Tumbling Dunes · Beginner” or “Continue · Gearworks · Beginner” when only lesson progress exists).
- **Explore** is shown as a secondary button below Play. It is greyed and disabled with “Finish your first route to explore” until a route is complete, then becomes active and opens Keycap Kingdom with “Keycap Kingdom · <keys> / 6 keys”. Lesson stars alone do not unlock Explore.
- **Players / Options / About** stay as the small utility row. Options now also lists **Typing tutorial** and **Posture & hand placement** (▶ 1:03 · 9 chapters), so the film stays reachable later; its button is Back to title. Every previous title destination is reachable in at most two clicks: Play, Explore (after a route), Players and About in one; Typing tutorial, the posture film and Lessons map via Options in two. Lessons map and pause Options keep their existing entries.
- Tests: `check.cjs` adds a title group (five buttons, dominant Play, no WPM on Play, fresh greyed Explore, guided chapter 1 film and Back, Options to Typing tutorial / posture film / Lessons map in two clicks, About and Players in one, returning Play continues Today’s practice, route/stage sublabel, Explore unlocks after route one and opens Keycap Kingdom). Existing title assertions in `check.cjs`, `browser-check.cjs`, `desktop/app-check.cjs` and `layout-check.cjs` updated. Screenshots: `screenshots/lk-after-title-fresh.png`, `lk-after-title-tutorial.png`, `lk-after-title-returning.png`, `lk-after-title-returning-lessons.png`.

## Sibling Race mode (2026-12-23)
- Added **Sibling Race** (`race.js`): two runners, one keyboard, one shared text. The keyboard is split by the typing hand from `finger()`: left racer uses F-side keys (Q A Z W S X E D C R F V T G B), right racer uses J-side keys (Y H N U J M I K O L P and punctuation). Spaces and neutral keys do nothing. A key counts only for the racer whose half it belongs to; wrong-half keys do nothing at all, and a wrong own-half key only resets that racer's streak and lowers their accuracy without costing ground.
- Each racer has their own lane with the same lead and scroll rules as Adventure, a key at the far end, and a progress bar. Each racer types the letters of the shared passage that belong to their half; all three race passages are balanced (Beginner and Explorer and Master have equal left and right key counts). First runner to type every own-half key reaches the key and wins. If both runners are caught by the scroll before either finishes, the race ends with no winner and both are celebrated.
- Results show big accuracy and best streak for both racers, with correct keys and WPM as small secondary stats, and copy that celebrates both runners without loser-shaming.
- Entry points: **Sibling Race** in title Options, Lessons map and pause Options, labelled “Two players · One keyboard”. Setup reuses the Crew runner art and wardrobe (`actors`, `portrait`), with a runner picker for each side and profile or Guest for each side.
- Guests work without creating profiles. Guest races never write tutor, mastery, rewards, profile or any other save. Race history and key practice stats are written only when both racers are two different named profiles and **Record race** is switched On. With two named players the race uses the lower of their two stages; with guests a Beginner / Explorer / Master picker is shown.
- Esc pauses both runners. Restart race, New race, Main menu and Exit game are in the pause dialog. Reduced motion removes the bob/hop animation and freezes lane decoration; sound follows the existing audio settings and music tune.
- Tests: `check.cjs` adds two Sibling Race groups: balanced passages; title/pause Options and Lessons entry points; split-key routing with real `press()` calls; wrong-half keys doing nothing; wrong own-half key accuracy/streak effect; neutral Space and countdown; pause freeze and Resume; win condition; both-caught race; Race again reset; guest saves untouched; lower-stage difficulty; opt-in required; opt-in recording for both profiles including history, mastery and WPM; report listing; and no-opt-in isolation. Screenshots: `screenshots/lk-race-setup.png`, `lk-race-start.png`, `lk-race-mid.png`, `lk-race-finish.png`.

## Parent PIN, Classroom boundary, and stability pass (2026-12-22)
- Added `guard.js` and parent PIN protection for learning analytics. The first protected action asks for a 4 to 8 digit PIN. The PIN is stored as a salted SHA-256 hash (1,200 rounds) in `lostkeys.parent.pin.1`; the plain PIN is not saved. Five wrong tries lock entry for 20 seconds. Wrong tries and the lockout persist across page reloads (`lostkeys.parent.lock.1`), a damaged lock record fails closed for one wait, and a successful unlock clears the record. Damaged PIN storage fails closed. Successful owner tokens last 5 minutes and are tested just before and after expiry.
- PIN-gated the Parent dashboard, cross-player progress reports (read-only, still gated), player deletion and reset, erase-all, and the delete list. Own-player reports and normal play do not ask for the PIN. Erase-all keeps the PIN and Classroom setting; player export/import excludes them and import rejects extra fields.
- Added title Options → **Adult controls** (behind the PIN). It opens the Parent dashboard or delete list with the unlocked owner token and switches **Classroom edition** on or off. The setting is stored in `lostkeys.classroom.1`, is off by default, and has no visible labels on the title or student screens.
- Classroom edition boundary: when on, student-facing Options, Players, Lessons map and Practice menu entries hide Parent dashboard and Delete. Direct calls to `players.deleteList`, `tutor.dashboard` and another player's `tutor.report` still ask for the PIN, so students cannot delete their own or another student's data from student routes. The full hosted Classroom edition (teacher accounts and class server) is not built; this is the local device boundary.
- Save hardening from stress tests: corrupt `tutor.1` rows/history/best/pace/tips/mastery are sanitized on load instead of crashing the Practice menu; every player's tutor save is sanitized when the dashboard or a report reads it (a corrupt inactive player no longer crashes the Parent dashboard); `rewards.js` normalizes fields and caps claimed history at 500 entries so long sessions still export/import; `workshop.js` records and `lostkeys1` route data are sanitized on load. Export now writes canonical sanitized values for every field, so damaged saves can still be exported and imported without losing their readable data; fields that cannot be read are left out instead of blocking the backup.
- Fixed from stress/browser checks: pure-JS SHA-256 padding order; Adult controls calling `players.deleteList(token)` instead of `deleteList('', token)`; a stale `coaching` dialog class left after closing the posture film, which broke later dialog layouts (such as the Progress report at 760×520).
- Tests: `lock-check.cjs` (PIN setup, salted hash, persistent lockout across reloads, token expiry, damaged storage/lock recovery, dashboard/report/delete gates, Classroom owner switch and student blocks, erase-all keeps PIN, lock and Classroom setting); `stress.cjs` (7 groups: corrupt saves across boot/menus/reports/rewards/kingdom/practice, 650-day reward history, blocked storage, 40-player isolation and erase-all, corrupt inactive-player dashboard/report/export/import, import fuzz, dialog/gameplay churn); `browser-check.cjs` (real Chrome: 7 window sizes across 10 core dialogs, PIN setup/unlock/delete gates, read-only report, Classroom student blocks and owner delete, real keyboard Today's practice, certificate preview layout, offline/no-error check and 31,200-step stress); `desktop/app-check.cjs` (packaged app bridge, PIN, Classroom, keyboard, certificate preview, Exit game, restart persistence). `check.cjs` updated for PIN setup/unlock. All pass.
- Desktop and cross-platform: Linux `linux-unpacked/chezburber` and AppImage rebuilt and pass `desktop/app-check.cjs` under Xvfb. Added Windows zip target (`npm run dist:win`, `npm run dist:all`) and built `desktop/dist/Chezburber-and-the-Lost-Keys-12.0.0-win-x64.zip`. Wine starts the Windows build but its Electron runtime crashes under Wine; the Windows build has not been run on real Windows. Chrome file:// play was tested; a physical Chromebook was not available.
- Updated the screenshot gallery in `docs/screenshots/12.0.0/` with parent PIN setup, the Parent dashboard, Adult controls, the certificate preview, portrait layout and small landscape layout. See [SCREENSHOTS.md](SCREENSHOTS.md).

## Six-stage curriculum and parent dashboard
- Typing curriculum expanded from 12 to 21 lessons in six named stages: Beginner (3), Apprentice (4), Explorer (4), Adventurer (4), Architect (3) and Master (3).
- The original 12 lessons keep their indices, names and texts, so old stars, the punctuation treasure and the Twelve Star Crown keep working. Old saves load unchanged.
- New lessons: Home row review, Word bridges, Story sentences, Punctuation pals, Cabin blueprint, Beacon plans, Night watch, Long trail, Final expedition.
- The Practice menu groups lessons under stage headings and still starts with Continue and Personal practice. Recommended next lesson and Continue now walk through the stages in order (Beginner first, Master last), then the adventures.
- Progress report: stage progress line, keyboard-shaped key heatmap (rows are staggered like a keyboard), read-only view of any player from the dashboard. Print certificate for the twelve core stars, plus Print <Stage> certificate for each completed stage.
- Parent dashboard (Lessons menu, title Options, Practice menu): compares all players on the device with stars, routes, active practice time, accuracy, last practice date and the next recommended lesson. Select a player to open their report.
- Player import/export accepts the 21-lesson star set (indices 0 to 20) and shows stars out of 21. The import check still accepts older files.
- Tests: `check.cjs` types all 21 lessons through the on-screen keyboard, checks stage structure, old-save behaviour, stage order, menu grouping, dashboard summaries, read-only reports, stage certificates and print output.
- The game is now documented as keyboard-first. It is not designed for touch-only devices.
- Progress report and Parent dashboard panels use the screen width (up to 1040 px). The Practice menu panel widens to 760 px. The key heatmap stays keyboard-sized and centred.
- Desktop app: certificates open in an in-app print preview (white certificate page with Print… and Close). Print… opens the system print dialog through the desktop bridge; errors and cancel show a short message. Closing the preview reopens the report. In a normal browser tab, Print certificate still opens the browser print dialog and returns to the report.
- Parent dashboard: each player summary is its own line (the first line no longer uses the large gold report heading style).
- Desktop certificate preview: **Save as PDF…** saves the same certificate as a one-page A4 PDF through a save dialog (default name `Chezburber-<Certificate>-<Player>.pdf` suggested in the documents folder). Uses `webContents.printToPDF` with print backgrounds and the print stylesheet; `@page` margin is 14 mm. Saved, canceled and failed results show a short message in the preview. Print and PDF results stay available after a cancel, and the report reopens when the preview closes.
- Review fixes: Print…, Save as PDF… and Close lock while a dialog or PDF is being made (the main process also rejects a second request); Escape closes the preview and returns to the report instead of opening the pause menu, and keys do not reach the game while the preview is open; the result message wraps; a missing result is reported as a failure; the preview opens when either bridge method exists; `desktop/pdf-check.cjs` tests the main handlers (filename cleanup, cancel, save, write error, busy guard, sender check, print result).

## Title screen try-out (final)

- Logo: true italic slant is back on the thick, chunky gold lettering.
- Menu: about 13% larger than the previous approved menu.
- Background: richer royal-blue gradient with a soft blue glow at the top right.
- Artwork: fade and cover size are unchanged from the previous approved version.
- Title music: new original looping tune "Home of the Lost Keys" (track 10, `Soundtrack/10-Home-of-the-Lost-Keys.mid`). It plays on the title screen and switches to the class or route tune when a game starts.
- Key shimmer, drifting particles, waterfall streaks and hover effects were removed after review.

## 1. Build verification and player backups
- Rebuilt `LostKeys.html` from source with `build.py`. All existing gameplay, artwork, MIDI tracks, saves and standalone offline play are preserved.
- Added **Export player** and **Import player** in the Players menu (`profiles.js`).
  - Export writes versioned JSON (`format: lostkeys-player`, `version: 1`) for the selected player only. Fields: `lostkeys1`, `lostkeysMusic`, `preferences`, `voice.1`, `lostkeys.rewards.1`, `lostkeys.kingdom.1`, `lostkeys.workshop.1`, `tutor.1`. Player 1 keeps unprefixed keys. The shared player directory and session flags are excluded.
  - Import validates size, version, name, unknown fields, scores, runner IDs, workshop records, tutor data, voice settings, rewards and plot data (81 columns, at most 10 blocks each, palette 0–9) before writing anything. File names are never used as storage paths.
  - Preview shows nickname, routes, stars and builds. Duplicate names ask for a distinct nickname. Import writes to a fresh player ID, verifies every record, then adds the directory entry. Failures roll back only the new records. Your current game and existing saves stay untouched until you choose to switch.

## 2. Responsive teacher
- `learn.js` now tracks aggregate expected letter pairs (fresh after pauses, lesson changes and profile switches) with counts and response intervals. No raw input or replay stream is stored.
- Personal practice blends troublesome pairs into original words and sentences (for repeated TH misses: “the thin path”) and shows the suggested hand and finger for each key. Easy successes are mixed in. A focus key or pair retires when its recent accuracy is 90% or better over at least 8 outcomes.
- `hands.js` adds `reach(k)` to describe the suggested finger and reach direction.
- Repeated errors show one short, dismissible inline tip (for example “Find the bump on J. Find the bump on J. Rest your index finger there.” style cues, exact wording in `learn.js`). Tips are non-blocking, so clocks keep running normally.
- `game.js` adds optional pace suggestions: next available pace after three clean wins at 95%+ at the current speed; a slower pace after two losses. All six pace options remain.
- Lessons map and Practice menu show a recommended next activity (unfinished school lesson or next adventure), separate from best scores. Continue starts the lesson from its beginning with a fresh clock.
- Progress report adds dated WPM and accuracy charts with readable text equivalents, activity filters (All / Short drills / Scrolling runs / Paragraph attempts), practice time, suggested next drill, and a separate list for partial attempts. Completed results are charted; partial attempts stay separate.

## 3. Narration and character voices
- New `voice-manifest.js` holds replaceable original narration cues for all nine posture film chapters, nine introductions, nine rescue lines, encouragement lines and milestones.
- New `voices.js` uses optional device-local speech (`speechSynthesis`, local English voices only, no network audio). It ducks the music while speaking, cancels stale lines, prevents overlaps, avoids per-keystroke interruption, and stays silent when muted, when no local voice exists, or when the browser has no speech support.
- Posture film narration follows open, replay, chapter changes, seek and pause. A Narration on/off button sits beside Replay and the chapter picker. Silent playback, native controls, captions and transcript are unchanged.
- Scene dialogue, crew introductions, rescue lines, lesson encouragement and milestones use distinct character pitch/rate styles.
- Voice volume and mute are per player in `voice.1` (also carried by Export/Import). Controls are in the music settings dialog. Temporary audio: device speech only; no recorded audio files are bundled. Replace manifest lines or add local recordings later.
- MIDI tracks and the audio state checks are unchanged.

## 4. Rewards with a purpose
- New `rewards.js`, stored in `lostkeys.rewards.1` (per player, included in export/import), separate from the letter and landmark block economy.
- Daily challenge for each local date: target scales with progress (30 / 70 / 120 correct keys). Retries are allowed; the reward is recorded once per player per date with a stable ID (`daily-YYYY-MM-DD`). Missed days cost nothing.
- Nine hidden treasures with clues and earned states, tied to real accomplishments (first key, clean boss, punctuation lesson star, 100% scrolling run, Pine Hollow Cabin, twelve stars, and the three interior treasures). Repeat claims are harmless.
- Crew wardrobe: None, Scarf, Hat and Backpack. Previews update all nine runner portraits; `art.js` draws accessories without changing runner silhouettes, abilities or IDs. Selection persists per player.
- Optional seasonal kingdom scenery (Year-round default, Winter, Spring, Summer, Autumn) and themed daily challenge titles. Seasonal layer is decorative only and never changes placed blocks or earned items. Reduced-motion option in Rewards plus `prefers-reduced-motion` support.
- New **Rewards** button opens the daily status, treasure clues/earned states, season and reduced-motion controls.

## 5. Enter what you build
- In Keycap Kingdom, completed Pine Hollow Cabin, Beacon Bay and Cloudkeep Castle detail views now show **Enter cabin / Enter bay / Enter castle** beside the existing replay and map actions. Locked buildings cannot be entered.
- `kingdom.js` draws original voxel interiors with the selected runner (wearing the chosen wardrobe item), fireplace, window/lantern, workbench, discoverable treasure chest and an exit door. Arrow keys choose hotspots and Enter acts; taps work on the hotspots; **Exit to island** returns to the same island detail view.
- Workbench offers a short typing task (“fix the hinge”, “trim the wick”, “ring the bell”). While the task runs, typing keys are kept separate from navigation; Esc stops the task. First completion records a stable claim ID (`bench-<site>`); repeats are free with no duplicate payout.
- Interior treasure chests award the three interior treasures once each.
- Opening and closing a building during a paused run leaves elapsed time, scroll position, typed progress and score display unchanged.

## Tests
- `node check.cjs`: all previous passes plus new passes for player export/import, adaptive teacher, voices, rewards and interiors.
- `node audio-check.cjs`: passes (music/ducking intact).
- `node export.cjs`: all MIDI tracks export and decode.
- Real browser checks in headless Google Chrome 159 via CDP (Playwright for Python is not installed in this environment): layout at 1920×1080, 390×800 and 760×390; physical-keyboard drill, movement, pause; Players export/import UI; posture film chapters/seek/replay; Rewards dialog; Crew wardrobe preview; cabin interior and workbench typing. All passed with no page errors.
- [SCREENSHOTS.md](SCREENSHOTS.md) shows the desktop, portrait and landscape layouts, Rewards, Crew wardrobe and Pine Hollow Cabin interior.

## Not yet verified on real devices
- Touch hardware, phone rotation, iOS Safari speech voices, Android Chrome, print preview of the certificate, and file download/upload from a real browser dialog were not tested on physical devices. These are the recommended manual checks.


## Desktop app
- Added `desktop/` with an Electron wrapper that runs the offline `LostKeys.html` in its own window.
- Added a game icon, window size memory, F11 full screen, Ctrl+Q quit and a saved window position.
- Blocked all network requests and new windows; the desktop game uses local files only.
- `build.py` copies the rebuilt game into `desktop/app/`.
- Added `npm run dist` (electron-builder) which makes `linux-unpacked/chezburber` and a single-file `.AppImage`.
- Saves stay in the desktop app's own profile folder, separate from browser saves.
- The desktop app now uses the supplied `LostKeys-Icon.png` and `LostKeys.ico` (copied to `desktop/assets/`) for the window icon and AppImage icon.
- Added `desktop/install-launcher.sh` to install (or remove with `--uninstall`) an app-menu launcher with the real icon. It is not installed automatically.

## Wider keyboard and fullscreen desktop update
- Wider on-screen keyboard for desktop and fullscreen: keys are wider (984-unit layout, 88-unit keys) with the same board height, so the playfield keeps its original size. (`#board` max-width 980 px, height back to 20dvh up to 178 px.)
- Desktop app starts fullscreen by default. F11 still toggles fullscreen; the choice is remembered in `window.json`.
- Includes the `desktop/` Electron app, real icon, app-menu launcher script, `desktop/package-lock.json`, and the wider-keyboard screenshot in [SCREENSHOTS.md](SCREENSHOTS.md).

## Review update (desktop layout and fullscreen)
- Added **Exit game** to the Esc pause menus for runs, typing school and the workshop. It quits the desktop app through a small preload bridge (`desktop/preload.js`); in a browser it shows a short message to close the tab. `F11` toggles fullscreen through the same bridge.
- `art.js`: keyboard layout values are named (`kbW`, `keyW`, `keyPitch`, `pad`, `stagger`, `spaceW`); the space bar is exactly centered and the rows are symmetric inside the 984-unit keyboard.
- `index.html`: removed duplicate, overridden `#board` height rules. The active rules are: 20dvh (90 to 178 px) on desktop, and the existing phone rules.
- `desktop/main.js`: window state is saved by one function, the fullscreen choice is flushed when the window closes, and the preload bridge is included in the build. Fixed a startup fullscreen race: resize saves are skipped while fullscreen or maximized, so the first start can no longer save `fullscreen:false` by mistake. F11 is handled by the page through the preload bridge.
- `check.cjs`: asserts that both pause menus offer **Exit game** and **Resume**.

## Title page and menu
- The game opens on a title page with the game logo and a menu: **Adventure** (next route), **Typing school**, **Lessons and routes**, **Keycap Kingdom**, **Builder's Workshop**, **Rewards**, **Posture and hands**, **Change runner** and **Exit game**. A footer line shows routes cleared and the F11 hint for the desktop app.
- The Esc pause menu now has **Main menu** to go back to the title page. The title page hides the game, stops music and ignores typing keys until a menu item is chosen.
- An earlier menu snapshot did not contain a title page. The feature was built on the current sources so desktop, rewards, voices, export/import and the wider keyboard stay in place.
- Desktop app and AppImage rebuilt; `check.cjs` asserts the title page, menu items and **Main menu** in the pause dialog. Screenshot: [title screen](docs/screenshots/12.0.0/01-title-screen.png).

## Supplied title artwork
- The launch title page now shows the supplied scene from `LostKeys-Title.png` (red-haired Chezburber leaping toward a glowing key above floating islands with F and J keycaps). `title.jpg` is a direct JPEG copy of that master; no replacement art, no crop and no icon is used.
- The artwork is the CSS background of `#titleScreen .cover` and is embedded in `LostKeys.html` by `build.py`. Desktop layout keeps the art on the left and the live title and menu on the right; portrait puts the scene above the menu.
- Rebuilt `LostKeys.html`, the desktop app, the AppImage and the launcher. Added screenshots at 1920x1080, 390x800 and 760x390 plus a real-desktop fullscreen screenshot.

## Approved title layout
- Title screen rebuilt to the supplied reference: full-bleed split scene (art fills the left, dark blue panel on the right) with the gold-rimmed LOST KEYS logo, gold **Play now** with the next route and pace, teal **Typing tutorial**, **Watch video** and **Explore** (keys count), small **Players · name**, **Options** and **About** buttons, and the CHEZBURBER STUDIOS line.
- **Options** keeps every existing feature: Music & sound, Rewards & wardrobe, Lessons & routes, Builder's Workshop, Change runner and Exit game. **About** shows the short game and studio note.
- Portrait layout puts the scene above the menu. Added screenshots at 1920x1080, 1280x800, 760x390, 390x800 and a real fullscreen desktop capture; rebuilt `LostKeys.html`, the desktop app, the AppImage and the launcher.

## Title blur and Escape exit
- The right panel now has a blurred copy of the title art behind a dark blue gradient, and the LOST KEYS logo has a soft gold glow.
- Escape on the title page now opens an **Exit game?** confirmation: **Keep playing** stays on the title page, **Exit game** closes the app (in a browser it shows the close-tab message). Escape closes the confirmation.
- Rebuilt `LostKeys.html`, the desktop app, the AppImage and the launcher; refreshed screenshots.

## Blur moved to the artwork edge
- The blur now sits only on the right edge of the title artwork, where the scene fades and softens into the blue panel. The panel behind the text and menu is a plain blue gradient again.
- Removed the blurred panel copy (`title-blur.jpg`) and the extra logo glow. Rebuilt the desktop app, AppImage and launcher; refreshed screenshots.

## Seamless artwork blend
- The title artwork now runs under the panel and fades out with a mask and a soft blur. The panel starts transparent and becomes solid blue before the menu, so there is no straight line between the art and the blue panel.
- Portrait fades the scene down into the menu panel. Rebuilt the desktop app, AppImage and launcher; refreshed screenshots.

## Softer, thinner blend
- The fade band between the artwork and the blue panel is narrower and softer: the mask runs from 80% to 100% of the art layer, the blur is 18 px, and the panel becomes solid blue by 8% of its width. Portrait fade is also thinner. Rebuilt desktop app, AppImage and launcher; refreshed screenshots.

## Slightly darker title background
- The blue panel is a little darker (#122450 at the blend edge, #0a1736 mid, #07112b right; portrait and base likewise). The artwork blend, menu and Escape exit confirmation are unchanged. Rebuilt desktop app, AppImage and launcher; refreshed screenshots.

## Top-right glow and slanted title
- Added a soft blue radial glow in the top-right corner of the blue panel (portrait too).
- Slanted the LOST KEYS wordmark slightly (skew and small rotation) and gave the small title line a slight tilt, matching the reference. Rebuilt desktop app, AppImage and launcher; refreshed screenshots.

## Delete players and saved data
- **Delete player or saved data** now appears in the Players menu and in the title **Options** menu.
- It lists each player to delete or reset, plus **Erase all players and saved data**. Deleting the current player switches back to Player 1 and reloads. Every action asks for confirmation with Cancel first, and unrelated storage is not touched.
- Rebuilt the desktop app, AppImage and launcher; `check.cjs` has a new delete/reset test group.

## Today's practice and lasting mastery

- **Today's practice** is a three-part daily session in `learn.js`: a warm-up on weak keys and pairs, the next stage lesson, and a short review passage from an earlier stage that uses current weak keys. A dialog opens between parts and at the end.
- Entry points: **Continue** (practice button and Practice menu first item), title **Play now**, and **Start Today's practice** on the Rewards daily challenge card (`game.js`, `rewards.js`, `learn.js`). The lesson part earns stars and advances the next lesson. The review part is built when the lesson finishes, so it uses the fresh weak keys from today's warm-up and lesson, and picks the earlier-stage passage that best covers them. It shows **Watch** only for keys that are in the chosen passage. The first lesson reviews the Home row review passage.
- Lasting mastery: per player `mastery` in `tutor.1` stores daily hits and totals per key, capped at 10 days. A key is mastered after 3 separate days with at least 6 attempts and 90% accuracy per day, and only if it is not weak now. Keys under review are current weak keys and the letters of weak pairs, without mastered keys. A mastered key returns to review if it becomes weak.
- Progress report and Parent dashboard show mastered keys and keys under review for each player. Old saves load with empty mastery. Export/Import validation accepts up to 10 mastery days per key (matching the gameplay cap) and rejects malformed records.
- Tests: `check.cjs` adds a Today's practice and mastery group (three parts, dialogs, lesson star and next lesson, daily challenge claim, title, Continue, menu and Rewards entry points, mastery over three dates, weak-key review, mastered key returning to review, report and dashboard text, reload persistence, import validation).
- Real-keyboard playthrough fixes (desktop app on the real screen, kernel virtual keyboard): **Lesson done!** says **★ Star earned!** when the lesson earns a new star; active practice time and drill speed are recorded again (each typing gap up to 15 seconds adds to active time, restoring the reference behavior), so report and dashboard show real active time and completed drills show WPM; the WPM chart leaves out results with no speed instead of showing `null WPM` and says `No speeds to chart for this filter yet.` when only no-speed results exist; pairs that include Space read `Space + A` instead of a bare letter. Audit follow-up: the Practice menu keeps focus on its first button after grouping lessons under stages, the crew picker focuses the selected runner, and sessions started from the title Options → Lessons & routes map now leave the title screen (as the reference `reset()` did) so keys are not blocked. Dialog first-button focus is kept as a defensive guard (`showModal()` already focuses it in Chromium). `check.cjs` covers the star message (earned and already earned), active time in report and dashboard, the 15-second break exclusion, the chart filter and empty note, Space pair labels, Practice menu focus and the title Options path. See [SCREENSHOTS.md](SCREENSHOTS.md) for current captures.
- Docs: `README.md` and `CHANGELOG.md`.
- Classroom note: Home stays offline and family-first, and the local Classroom boundary is off by default. A hosted Classroom Edition is not included in this release.

## Hint tip over the dirt strip

- The dismissible finger reminder (shown after three misses on a key) now overlays the dirt strip at the bottom of the scene instead of sitting in the keyboard panel, so opening or closing it no longer changes the page height or moves the scene and keyboard. On screens up to 1240 px wide the team/score line hides while the tip is open so they do not overlap; on small screens the tip is compact (long Shift tips can wrap to a second line).
- Wrong keys no longer swap the hint text for "Try again. …"; the scene banner shows "Try again" as an overlay (no layout change) until the next key. The red miss cell, low tone and finger line still show the key and finger. The hint area above the keyboard keeps a constant height while typing. `showTip()` rebuilds the tip only when its text changes, so its live status region is not re-announced on every keystroke and a focused "Got it" button keeps focus.
- Tests: `check.cjs` checks the tip's placement and absolute overlay, that a wrong key keeps the hint text and shows the scene banner, that three misses show the tip without rebuilding it on an unchanged `ui()` call, and that a correct key clears them. Layout measured in Chrome 159 at 1920×1080, 1280×720, 1024×768, 760×390, 390×800 and 360×640: no change to the scene, keyboard panel, keyboard, hint or footer rectangles with the tip, on a wrong key or during warm-up and lesson typing. Verified in the packaged desktop app on the real 1920×1080 screen. Limit: between parts or tutorial steps at narrow widths, hint or prompt wrapping can still change the panel height (19–33 px measured at 1024×768 and 390×800); at 1920×1080 they measured stable. See [SCREENSHOTS.md](SCREENSHOTS.md) for current captures.

## Daily reward message in the header gap

- The "Daily challenge complete! … reward earned." message (`#toast`) now sits in the header gap as a flex item between the logo/Players block and the Crew/Lessons/music/pause menu instead of fixed across the footer buttons. The logo and menu are locked with `flex:none`, so they never shrink or move; the message shrinks and wraps inside the free gap, so all five seasonal titles fit without covering controls.
- On phones (≤640 px wide) the message sits below the header (68 px from the scene top, with smaller text on narrow and short screens); on short windows (≤560 px high) it uses the compact header gap; short narrow windows get a compact wrapped box between the logo and menu at the top of the scene.
- While the message is open the "Try again" scene banner is hidden (and wrong keys do not set it), so the overlays never overlap. The team/score line hides only at the tight sizes where the message would cover it (≤370×620, ≤330×660, ≤640×380 and 641–655×≤380), and stays visible at normal sizes such as 360×640, 568×390, 641×561, 660×600, 667×375 and 760×520. A new message cancels the previous auto-hide timer.
- Tests: `check.cjs` checks the message's placement in the header gap, the locked logo/menu, the banner-hiding rule, daily completion text and visibility, all four seasonal messages, timer cancellation, and wrong-key behaviour during and after the message. New `layout-check.cjs` (Node 22+ and Chrome/Chromium) sweeps all five seasonal messages in Today's practice and Typing School across 320 layout cases (desktop 641–1920 × 561–1080, narrow phones, short landscape, plus HUD-visible checks): no overlap with buttons, labels, HUD, banner or tip and no layout movement; only 320×568 Typing School (existing 13 px horizontal overflow, 66 px scene) fails; widths 360 px and up pass. Verified in the packaged desktop app on the real 1920×1080 screen, including auto-hide, HUD visibility and wrong-key behaviour. See [SCREENSHOTS.md](SCREENSHOTS.md) for current captures.
