# Chezburber and the Lost Keys — full feature list

**A typing adventure worth playing.** Chezburber and the Lost Keys turns keyboard practice into a side-scrolling adventure for children, families and classrooms.

Developed by **Chezburber Studios**. This inventory describes **12.0.0 source**. See [screenshots](SCREENSHOTS.md) and [current Help](LostKeys-Help-12.0.0.md).

## 1. Keyboard-first typing adventure

- Six side-scrolling routes with original block-style characters and artwork.
- Read the text across the top. The gold block is the next keystroke; press Space when the gold highlight is blank.
- Each correct keystroke moves the runner one tile. At five characters per word, scroll speed is WPM / 12 tiles per second.
- Four tiles of initial lead give eight seconds at 6 WPM. Incorrect taps cost time and accuracy.
- Six pace choices in typing school; optional automatic pace suggestions after clean wins or repeated losses.
- Crew of nine runners: Chezburber, Kernel Stix and Nuggy from the start, plus six companions unlocked by routes. Each companion has an automatic power.
- **Adventure** mode adds dialogue with Next/Enter or Skip, moving roads, three boss shields on The Last Key and a group ending after all six keys are recovered. Jumps and lifts follow typing automatically.
- Best route accuracy and runner choice use local browser storage when available.

## 2. Typing school and 21 guided lessons

- 21 lessons in six named stages on US QWERTY: Beginner (3), Apprentice (4), Explorer (4), Adventurer (4), Architect (3) and Master (3).
- The Practice menu groups lessons under stage headings with stars and best scores.
- **Today's practice** is a three-part daily session: a warm-up on weak keys and pairs, the next stage lesson, and a review passage from an earlier stage using current weak keys.
- Personal practice blends recent error keys, weak pairs and easy successes into fresh words and sentences. It stays untimed.
- A star is earned at 90% accuracy or better. Correct key mastery needs three separate days with six or more attempts and at least 90% accuracy each day.
- Progress report shows stage progress, keyboard-shaped expected-key accuracy heatmap, dated WPM and accuracy charts with text equivalents, recent and partial attempts, focus-key response intervals, estimated active time and next lesson recommendation.
- Pauses and intervals over 15 seconds are excluded from active practice time.
- Print certificate after earning the 12 core stars, plus a stage certificate when a stage is complete. Desktop opens a certificate preview with Print… and Save as PDF….

## 3. Builder's Workshop and timed paragraphs

- Three paragraph building projects with displayed time and speed targets.
- Each countdown uses whole seconds at its target WPM, rounded down so the deadline is visible from the start.
- The first attempted character starts the clock. Match case, punctuation and spaces; use Shift for capitals.
- Mistakes affect accuracy and time but never remove blocks. Esc pauses.
- Finish the whole paragraph before time runs out and meet the target WPM to unlock the model. Existing unlocks are preserved.
- Reopen completed builds to view them again. Best results and finished models are stored locally.

## 4. Keycap Kingdom

- A paused island map with one landmark for each of the six campaign routes, three workshop projects and full typing school.
- The personal plot is 9 × 9 with stacks up to 10 blocks. It starts with 40 blocks, plus 10 per restored landmark and 1 for every 5 correct keys typed in this edition.
- Build with taps or arrows, Space/Enter to place, Delete/Backspace to reclaim and Undo for the last edit in the session. Remove tool works with taps.
- Enter completed Pine Hollow Cabin, Beacon Bay and Cloudkeep Castle interiors. Each has interactive hotspots, an exit door, a workbench typing task and a hidden treasure chest.
- The kingdom is decorative and local; placed blocks and earned items are stored in `lostkeys.kingdom.1`.

## 5. Rewards, wardrobe and seasons

- Daily typing challenge with a goal that scales with progress (30, 70 or 120 correct keys). Retries are free; missed days cost nothing.
- Nine hidden treasures tied to real accomplishments and interior discoveries.
- Crew wardrobe with None, Scarf, Hat and Backpack. Previews update all runner portraits without changing abilities or silhouettes.
- Optional seasonal kingdom scenery: Year-round, Winter, Spring, Summer and Autumn. Decoration never changes blocks or earned items.
- Reduced-motion option in Rewards plus `prefers-reduced-motion` support.
- Rewards data stores locally in `lostkeys.rewards.1`.

## 6. Family profiles, export and import

- Local player profiles with a player chooser at startup after a second player is added.
- Each profile remembers runner, route scores, unlocks, finished projects, workshop scores, typing school completion, kingdom, hand guide setting, pace, music volume, voices and rewards.
- **Export player** writes versioned JSON (`format: lostkeys-player`, version 1) for one selected player.
- **Import player** validates size, version, name, unknown fields, scores, runner IDs, workshop records, tutor data, voice settings, rewards and plot data before writing anything.
- Import preview shows nickname, routes, stars and builds. Duplicate names ask for a distinct nickname. Import writes to a fresh player ID and rolls back the new records on failure.
- Parent PIN and Classroom edition settings are excluded from player exports, and import rejects extra fields.

## 7. Parent PIN and local Classroom boundary

- The first protected action asks for a 4 to 8 digit parent or teacher PIN.
- PIN is stored as a salted SHA-256 hash (1,200 rounds) in `lostkeys.parent.pin.1`; the plain PIN is never saved.
- Five wrong tries lock entry for 20 seconds. Wrong tries and the lockout persist across page reloads in `lostkeys.parent.lock.1`. Damaged PIN or lock storage fails closed.
- Owner tokens last 5 minutes.
- PIN protects Parent dashboard, cross-player read-only reports, deleting players, resetting Player 1, erase-all and the delete list.
- **Adult controls** behind the PIN opens the Parent dashboard or delete list without asking again, and switches Classroom edition on or off.
- **Classroom edition** is off by default and stored locally in `lostkeys.classroom.1`. When on, student-facing Options, Players, Lessons map and Practice menu still hide Parent dashboard and Delete entries. Direct calls to those functions still ask for the PIN.
- Erase everything keeps the PIN and Classroom edition setting.
- This is the local device Classroom boundary only. Hosted teacher accounts, class rosters and a class server are not included.

## 8. Soundtrack, narration and posture guide

- Ten original standard type-0 General MIDI tracks in `Soundtrack/`, also generated and played locally by a small browser FM synth.
- Separate music volume and typing sound controls. Music starts on first interaction and pauses in menus.
- Title, route and classroom themes; success and retry cues play once.
- A 63-second posture and hand placement film with chapters, replay, written cues and a text alternative. Narration is optional device-local speech; no network audio or recorded voice files are bundled.
- Separate volume and mute per player in `voice.1`. Voices stay silent when muted or when no local voice exists.
- Screen-reader-friendly text equivalents for charts and controls; keyboard-first navigation.

## 9. Offline and private by design

- No accounts, server, analytics or network calls. The desktop app blocks network requests and new windows.
- Browser version stores data in local browser storage. Keep the same browser, origin and file path to retain access. Clearing site data removes profiles.
- Desktop app stores saves in its own Electron profile folder, separate from browser saves.
- Use Export player to move a profile between browsers or to the desktop app, and keep the exported file private.

## 10. Desktop app

- Electron wrapper with its own icon, full-screen start, window memory and a local save folder.
- Linux targets: unpacked `linux-unpacked/chezburber` and a single-file AppImage.
- Windows target: x64 zip built from the same sources. It has not been run on a real Windows computer.
- F11 toggles full screen and the choice is remembered; Ctrl+Q quits. Esc opens pause and **Exit game** quits through the preload bridge.
- Certificate preview with Print…, Save as PDF… (one-page A4) and Close.
- Optional Linux app-menu launcher script with the real icon. Not installed automatically.

## 11. Controls, devices and scope

- Physical keyboard required; on-screen keys and touch input remain as an aid but touch-only devices are not a target platform.
- US QWERTY finger guide below the keyboard highlights assigned fingers and can be hidden. The game cannot detect actual finger placement.
- One runner is active at a time.
- Linux desktop checked under Xvfb; Chrome file:// tested; physical Windows, Chromebook and printed-page checks remain open.
- Source-available proprietary software under [LICENSE.txt](LICENSE.txt); third-party components remain under their own terms.
