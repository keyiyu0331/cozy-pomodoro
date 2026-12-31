# Cozy Pomodoro

A cozy pixel-art Pomodoro focus timer. Set an intention, focus, reflect,
review your day — over a living scene with seasons, weather and ambient sound.

Everything runs in your browser. No account, no server; your data stays on
your computer.

## Timer and scenery

Start a session in the centre of the screen. Use Space to start or pause,
R to reset, and S to skip while the timer has focus. The bottom toolbar
opens Scene, Sound, Today and History. Press Escape to close a panel.
The top right has quick mute, fullscreen (where supported), and Settings.

In Settings → Personalization, enter your name and choose a space name.
Cozy Corner is selected by default. Choose Custom to write your own.
The title updates immediately and saves locally. Clear your name to
restore Cozy Pomodoro.

The landscape is drawn in layers by the canvas renderer. The clouds,
mountain ridges, house, garden and individual clusters of foliage are
generated in code and cached as transparent sprites. Edit the big tree in
`src/scene/tree/boughs.ts`, the blue cat in `src/scene/sprites.ts`, the
Siamese in `src/scene/layers/house/benchCat.ts`, and the boat and water in
`src/scene/layers/lake.ts`. Narrow windows bring the house, boat and cats
into the centre crop. Settings → Reduced motion freezes
the scene, as does the operating system's reduced motion preference.

## Run it

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development (reloads as you edit) |
| `npm test` | Run the unit tests |
| `npm run build` | Check types and build the finished app into `dist/` |
| `npm run preview` | Serve the built app from `dist/` (this is the installable, offline version) |
| `npm run process-audio` | Rebuild the sound files from raw recordings in `audio/` (needs ffmpeg). Add names to rebuild only some: `npm run process-audio -- rain water`. It warns if a loop is uneven at its loop point; for a recording that fades in, raise its `skipStart` in the script's table |
| `npm run generate-icons` | Regenerate the app icons |

## Button sounds

Every button makes a small sound when pressed. Choose it under Settings →
Sounds → "Button sound": Wooden tap, Soft pop, Keyboard click, or Off. It
shares the volume slider with the chime, and the mixer's Mute button silences
it too. The sounds are made in code (`src/audio/clickSound.ts`), and one
page-wide listener (`src/audio/useClickSounds.ts`) plays them, so new buttons
get the sound automatically.

## Live site

The app is published at https://keyiyu0331.github.io/cozy-pomodoro/ and is
rebuilt automatically whenever `main` changes (see
`.github/workflows/deploy.yml`). Open it in Chrome or Edge and use the install
button in the address bar to add it as an app; after the first visit it works
offline.

## Install it / use it offline

Offline support and installing only work in the **built** app, not in `npm run dev`:

```bash
npm run build
npm run preview
```

Open the address it prints. After the first load the app works without a
network connection. In Chrome or Edge, use the install button in the address
bar to add it as an app.

Note that the built app is at a different address from `npm run dev`, and
browsers keep data separately per address — so it starts with empty history.
Use **Settings → Data → Export / Import** to move your data across.

## Desktop app (Mac)

The same app can be built as a real Mac app, using [Tauri](https://tauri.app).
In the desktop app, the window jumps to the front when a focus session ends
(changeable under Settings → Behaviour → "Bring window to front").

The desktop app also shows the timer in the Mac menu bar, at the top of the
screen: a small pie that empties as time runs out, then the phase and the time
left, e.g. "Focus - 24:22". It keeps counting while the window is closed, and
clicking it brings the window back. Turn it off under Settings → Behaviour →
"Show timer in menu bar".

The window opens at 1280×720, exactly four times the 320×180 scene, so the
whole background is visible. (The scene always fills the window at a
whole-number size; at other window shapes its edges are cropped.)

The window has no title bar: the scene runs right to the top edge, with the
red, yellow and green buttons floating over it. Drag the window by its top
edge (an invisible strip, 28 pixels tall).

Closing the window with the red "x" only hides it: the app keeps running, the
timer and sounds carry on, and the window comes back when the session ends.
Click the Dock icon or the timer in the menu bar to show it sooner. To really quit, use Cozy Pomodoro →
Quit (Cmd+Q).

One-time setup: install Rust from https://rustup.rs. Xcode's command-line
tools are also needed.

| Command | What it does |
|---|---|
| `npm run desktop:dev` | Run the desktop app while developing (reloads as you edit) |
| `npm run desktop:build` | Build `Cozy Pomodoro.app` and a `.dmg` installer into `src-tauri/target/release/bundle/` |

The desktop app keeps its own data, separate from any browser; use Settings →
Data → Export / Import to move history across. It does not update itself:
rebuild it to pick up changes.

## Wind lab

With the dev server running, http://localhost:5173/wind-lab opens a test bench
for the tree wind effects (canopy rustle, wind streaks, loose leaves): change
the wind, pause, and step one frame at a time. It is a debugging tool and
saves nothing.

To use hand-drawn tree art in the wind lab, add `public/assets/sprites/tree_oak.png`: three
equal frames side by side (rest, rustle A, rustle B), trunk foot at the bottom
centre of each frame.

## Where things are

```
src/
  timer/       the timer's rules (pure, unit-tested) and actions
  state/       stores: timer, settings, history, tags, open dialog
  scene/       the pixel scene: theme data, layers, weather, wind, trees, renderer
  lab/         the /wind-lab debug page
  desktop/     glue for the desktop app (does nothing on the website)
  audio/       sound layers, mix logic, Howler wrapper, chime, button sounds
  components/  the panels and dialogs
  lib/         stats, export/import, retention, review logic
src-tauri/     the desktop app's native side (Rust) and its settings
scripts/       sound processing, icon generator, the offline service worker
public/        sounds, icons, web app manifest
```

See [CREDITS.md](CREDITS.md) for assets and licences.
