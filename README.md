# RWBY Character Select

An original, fan-made character select screen for RWBY, reimagined for
*RWBY: Grimm Eclipse*.

The game's own character select was pretty bland, and I saw a lot more
potential in it. Back in 2016 I designed my own take on it and shared a
[video demo](https://www.youtube.com/watch?v=5TYStxgqvhc) on the game's
[Steam community page](https://steamcommunity.com/app/418340/videos/?searchText=character+select&browsefilter=trend&filterLanguage=default).
People asked for more teams (JNPR, CFVY and others) and for 1P to 4P
indicators so a group could coordinate a full team. This version is my
follow-up to those comments, rebuilt from the original as a live site, and
the first time it has been posted to play:
[jessheart.github.io/rwby-character-select](https://jessheart.github.io/rwby-character-select/).

Press start, spin the team wheel, and have up to four players each pick a
character from any team and ready up. Once all four are ready, the dream team
gets its own screen, and its letters rearrange into a color name the way the
show names its teams (JNPR is "Juniper").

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
| Characters | ← → to browse, Enter to pick, Enter again for Ready, Esc to cancel or go back | Hover to browse, click to pick, click again for Ready (on touch: tap to preview, tap to pick, tap again for Ready), ‹ on the left to go back |
| Player slots | | Click a slot to switch to that player, or to change a player's ready pick |
| Dream team | | **Start over** to pick a new team |
| Anywhere | M to mute, F for full screen | ♫ button, full screen button beside it |

## Project layout

```
index.html          the stage and its four screens: title, wheel, characters, dream team
public/img/         the logo and title art; character cutouts in public/img/cutouts/
public/audio/       intro music and voice lines
src/teams.js        the team roster: every team and member lives here
src/main.js         wires the screens and the four players together
src/stage.js        scales the fixed 1920 x 1080 stage to fit the window
src/wheel.js        the team wheel
src/select.js       the character tiles
src/transition.js   screen-to-screen animations (title to wheel, opening a team)
src/particles.js    canvas particle effects (petals, motes, sparks)
src/colors.js       color words and the dream team color-name matcher
src/sfx.js          synthesized sound effects (Web Audio, no files)
src/audio.js        music, voice lines and the mute setting
src/style.css       all styles, in stage pixels
```

## Adding a team or character art

1. Add the team to `src/teams.js` with its acronym, spoken name, colors and
   four members. A member without a `cutout` shows as a "?" tile in its color.
2. When art is ready, add a **cutout** under `public/img/cutouts/<id>.webp` and
   set the member's `cutout` to it. A cutout is a transparent image of the
   character alone, with no background and no letter, 540 px wide.
   - The tile background is drawn in CSS from the member's `color`.
   - The big letter is the member's letter of the team acronym, set in Cinzel.
   - The black silhouette is the cutout with a CSS filter, so no separate
     silhouette image is needed.
3. Frame it. `frame: { x, y, scale }` positions the cutout in its tile
   (percentages and a zoom; with a zoom, a larger `x` moves the figure left).
   `face: [x, y, width]` marks the face in the cutout's pixels, so the small
   portrait in the player slot centers on it.
4. Optionally add a voice line under `public/audio/` and set `voice`.
5. If the cutout is AI-generated, set `aiGenerated: true` so the tile is
   labeled.
6. Optionally give the team its own particle `effect` (see `src/particles.js`).
   Without one it gets glowing motes in the team colors.

## Fonts

Display text (headings, names, tile letters, team acronyms) uses
[Cinzel](https://fonts.google.com/specimen/Cinzel), and small UI text uses
[Josefin Sans](https://fonts.google.com/specimen/Josefin+Sans). Both are under
the SIL Open Font License and are bundled from npm (`@fontsource`), so the site
loads no external font services.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages through
`.github/workflows/deploy.yml`. One-time setup: in the repository's
**Settings → Pages**, set **Source** to **GitHub Actions**.

## Disclaimer and credits

This is a non-commercial fan project, made out of love for RWBY and for what
*RWBY: Grimm Eclipse*'s character selection could have been, and as a
portfolio piece. It is not affiliated with or endorsed
by the rights holders, and nothing in it is offered for sale.

- **RWBY**, its characters, names and artwork are the property of
  Rooster Teeth Productions and the franchise's current rights holder,
  VIZ Media.
- **The logo and title art** are from *RWBY: Grimm Eclipse* (Rooster Teeth
  Games) and are not the author's. The character select design itself is the
  author's own reimagining of the game's screen.
- **The character portraits and silhouettes** are, as far as the author can
  tell, either screen captures from the show or official RWBY art. Some were
  found through image searches and fan wikis, where the original source isn't
  always clear. None of it is the author's work, and the author makes no
  claim to it. None of the character art is AI-generated, but AI image tools
  were used to help manipulate several images (swapping the background for
  green and, for some, tidying or sharpening the art) before they were cut
  out.
- **The intro music** is from the RWBY Volume 1 opening, "This Will Be the
  Day" by Jeff Williams, featuring Casey Lee Williams, and belongs to its
  respective owners.
- **Voice clips** were clipped from the game *RWBY: Grimm Eclipse* and belong
  to their respective owners.
- **AI-generated images**: there are none. If any are ever added for
  characters without official art, they will be labeled as AI-generated in
  `src/teams.js` and on their tile.

If you hold rights to any of this material and would like it credited
differently or removed, please open an issue.

The code in `src/` (including the synthesized sound effects) is the only
original work in this repository.
