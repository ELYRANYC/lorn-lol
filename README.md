# lorn.lol

A single-page React app — a clean, monochrome link-in-bio platform. 100% original. No backend, no persistence, no copied assets.

## Run

```bash
npm install
npm run dev
```

then open http://localhost:5173.

To build for production:

```bash
npm run build
npm run preview
```

## Surfaces (client-side routes)

- `/` — marketing home: sticky glass header, animated gradient hero, two product mocks, count-up stats, claim bar, pricing teaser, FAQ, footer CTA, full footer.
- `/lorn` — the profile: full-screen entry gate → glass card with conic-ringed avatar, typewriter-cycling username, badge row, 8 socials, view counter, pinned audio bar, configurable background.
- `/dashboard` — settings editor with live preview; every control mutates the live `/lorn` state.
- `/pricing` — expanded pricing + 12-row feature comparison table + FAQ.
- `/leaderboard` — top 20 profiles by views, top-3 emphasized.
- `/login` + `/register` — glass auth cards.

## Audio

The default ambient track is a Pixabay CC0 URL in `src/App.jsx` under `AUDIO_DEFAULTS`. Swap it from the dashboard's Audio tab or by editing the constant directly. The `<audio>` element is mounted at the app root and only starts playing after the user clicks "click to enter" on `/lorn` — no autoplay surprise.

## Project structure

- `index.html` — Inter via Google Fonts, mounts `#root`.
- `src/main.jsx` — React entry.
- `src/index.css` — Tailwind directives + monochrome design tokens + reduced-motion guard.
- `src/App.jsx` — the entire app (~2700 lines): defaults, icons, hooks, primitives, effects, layout, 7 pages, root.
- `tailwind.config.js` / `vite.config.js` / `postcss.config.js` — Vite + Tailwind v3 config.

## Design rules followed

- Strict monochrome: `#000`, `#fff`, opacity grays only.
- Inter via Google Fonts; large tight-tracked headings.
- 200–400ms cubic-bezier easing throughout.
- `prefers-reduced-motion` globally respected.
- 16–24px corner radii, soft shadows, glass cards everywhere.
- All state is in-memory React state — refresh resets to defaults.
