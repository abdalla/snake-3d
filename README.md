# 3D Snake

A 3D snake game built with [three.js](https://threejs.org/), vanilla HTML, and JavaScript (no build step).

## How to run

The project uses ES modules (`import * as THREE from "three"`), so it must be served over HTTP. Opening `index.html` directly in the browser (`file://`) **will not work**.

### Option 1 — Python (ships with macOS / Linux)

```bash
python3 -m http.server 8765
```

Then open: http://localhost:8765/

### Option 2 — Node

```bash
npx serve -p 8765
```

### Stopping the server

```bash
lsof -ti:8765 | xargs kill
```

Port `8765` is just a convention — any free port works.

## Controls

- **Arrow keys** or **WASD** — move the snake
- **Enter** or **Space** — start / restart after game over

## Files

- `index.html` — markup, HUD, and start/game-over overlays
- `style.css` — overlay and HUD styling
- `game.js` — game logic and three.js scene (snake, rat, lighting, shadows)

The high score is persisted in the browser's `localStorage`.
