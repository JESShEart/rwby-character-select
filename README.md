# RWBY Character Select

A fan-made, Grimm Eclipse-style character select screen for RWBY teams.
Press start, spin the team wheel, pick a team and lock in a character.

## Running it locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```sh
npm install
npm run dev      # dev server with instant reload
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Controls

| Screen | Keys | Mouse / touch |
| --- | --- | --- |
| Title | Enter | Click **Press Start** |
| Team wheel | ↑ ↓ to browse, Enter to choose | Scroll or swipe, click the centered team |
| Characters | ← → to browse, Enter to lock in, Esc to go back | Hover to preview, click to lock in (on touch: tap to preview, tap again to lock in) |
| Anywhere | M to mute | ♫ button |

## Project layout

```
index.html          the stage and its three screens
public/img/         character art, stripes and the logo
public/audio/       intro music and voice lines
src/teams.js        the team roster: every team and member lives here
src/main.js         wires the screens together
src/stage.js        scales the fixed 1920 x 1080 stage to fit the window
src/wheel.js        the team wheel
src/select.js       the character tiles
src/particles.js    canvas particle effects (petals, motes)
src/audio.js        music, voice lines and the mute setting
src/style.css       all styles, in stage pixels
```

## Adding a team or character art

1. Add the team to `src/teams.js` with its acronym, spoken name, colors and
   four members. A member without `art` shows as a "?" tile in its color.
2. When art is ready, add it under `public/img/` and point the member's `art`
   at it:
   - `<id>.png`: full portrait, 253 × 620 (or 506 × 1240 for sharper screens)
   - `<id>-black.png`: silhouette at the same size
   - `<id>-bg.png`: a thin vertical strip used for the bottom color band
3. Add a voice line under `public/audio/` and set `voice`.
4. Optionally give the team its own particle `effect` (see `src/particles.js`).
   Without one it gets glowing motes in the team colors.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages through
`.github/workflows/deploy.yml`. One-time setup: in the repository's
**Settings → Pages**, set **Source** to **GitHub Actions**.

## Credits

RWBY and its characters belong to their respective owners. This is a
non-commercial fan project.

<!-- TODO: credit the artists and sources for the character art and voice clips. -->
