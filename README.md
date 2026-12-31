# Happy New Year 2027 — Interactive 3D Gift Website

A standalone, zero-backend, mobile-first animated 3D New Year gift website built with **Vite**, **vanilla JavaScript (ES modules)**, **plain CSS**, **Three.js**, **GSAP (ScrollTrigger)**, **fireworks-js**, **Tone.js**, **html-to-image**, and **jsPDF**.

Fonts (`Cormorant Garamond`, `Caveat`, and `Noto Sans Devanagari` for Hindi wishes & PDF export) are self-hosted via `@fontsource`.

## Project Structure

- `src/config.js` — **single source of truth** for all names, dates, colours, strings, photo list, music settings, wish categories, final letter, and section toggles.
- `public/photos/` — drop your compressed WebP photos here (max `1600px` on the long side).
- `src/audio/audioEngine.js` — original Tone.js retro instrumental loop + interaction SFX (plus optional MP3 override).
- `src/scenes/` — Three.js starfield/lanterns and 3D glass wish jar (both with automatic CSS/SVG fallbacks if WebGL is unavailable).
- `src/sections/` — modular Phase 1 screens (`envelope`, `countdown`, `celebration`, `memories`, `wishJar`, `wishBook`, `finalLetter`).
- `src/pdf/exportWishBook.js` — lazy-loaded fixed-width A4 portrait scrapbook PDF exporter.

## 1. Edit Personal Content

Open [`src/config.js`](src/config.js) to customize:
- `from`, `to`, `year`, `targetDate` (ISO timestamp with timezone, e.g. `2027-01-01T00:00:00+05:30`)
- `theme` colours (including `aquaSplash`, `blushPink`, `champagneGold`)
- `sections` (`true`/`false` to toggle any screen)
- Every visible heading, button label, bubble message, PDF copy, and the `finalLetter` paragraphs
- Optional custom music: drop an MP3 into `public/audio/song.mp3` and set `music.mp3Url: 'audio/song.mp3'`

No personal names or messages are hard-coded outside `src/config.js`.

## 2. Add Photos

1. Compress each photo to **WebP**, maximum **1600px** on the long side.
2. Place them inside `public/photos/` (for example `memory-01.webp` through `memory-06.webp`).
3. Update `memories.photos` in `src/config.js` with each filename, caption, date label, tilt, and washi tape colour (`aqua`, `blush`, or `gold`).

If any photo file is missing, the site automatically renders a styled scrapbook placeholder instead of a broken image.

## 3. Run Locally

```bash
npm install
npm run dev
```

To test the countdown celebration immediately without waiting for midnight, append `?preview=10` to the URL:

```text
http://localhost:5173/?preview=10
```

Production build & local preview:

```bash
npm run build
npm run preview
```

## 4. Deploy to GitHub Pages

`vite.config.js` sets `base: './'` so the site works cleanly under any GitHub Pages repository subfolder, and `.github/workflows/deploy.yml` handles automated builds and deploys.

1. Push this repository to GitHub (default branch `main`).
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Wait for the **Deploy to GitHub Pages** workflow to finish — your gift site will be live at your Pages URL.

## Roadmap (Modular Architecture Ready)

- **Phase 2:** 3D ramp walk, trophy shelf, interactive rangoli, memory bubbles.
- **Phase 3:** Retro cassette player, 2027 oracle cards, polish, sellable template.
