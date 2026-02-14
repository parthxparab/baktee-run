# Baktee Run 💘

A single-page React endless runner game with a Valentine theme. Jump over obstacles, collect roses, survive long enough, and unlock a special finale.

## Tech

- React + Vite + TypeScript
- TailwindCSS
- HTML5 Canvas (`requestAnimationFrame` + delta time)
- `canvas-confetti` for celebration

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

## Controls

- Desktop
  - `Space` or `ArrowUp`: Jump
  - `ArrowDown`: Slide
  - `P`: Pause / Resume
  - Click canvas: Jump
- Mobile
  - Tap canvas: Jump
  - Swipe down: Slide

## How To Play

- Avoid incoming obstacles.
- Collect hearts/roses for points.
- You have 10 lives.
- Win by either:
  - reaching `500m`, or
  - collecting `25` roses.

After winning, you unlock the finale ask card:

> Baktee, will you be my Valentine? 💖

## Features

- Delta-time game loop for consistent behavior
- Coyote time + jump buffer for responsive jump feel
- Optional double jump support (enabled in constants)
- Difficulty scaling with fair clamps
- Particle effects + hit screen shake
- Parallax background and polished HUD
- Best distance/roses persisted in `localStorage`
