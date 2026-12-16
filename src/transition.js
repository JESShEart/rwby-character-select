// The "open the team" transition between the team wheel and the tiles.
//
// Opening: the focused team card's acronym letters fly to their tiles'
// letter spots, each tile grows out from behind its letter in that member's
// color, the letters then fade into the black silhouette, and the other
// teams push away up and down. Closing plays the same animation in reverse.
//
// Both screens are visible while it runs; flying letters are clones in an
// overlay so the real elements keep their normal styles.

const DURATION = 950;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const PUSH = 460; // px the other team cards move away

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// The box of the text inside an element, in stage pixels.
function textBox(el, stageRect, scale) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  return {
    x: (r.left - stageRect.left) / scale,
    y: (r.top - stageRect.top) / scale,
    w: r.width / scale,
    h: r.height / scale,
  };
}

function box(el, stageRect, scale) {
  const r = el.getBoundingClientRect();
  return {
    x: (r.left - stageRect.left) / scale,
    y: (r.top - stageRect.top) / scale,
    w: r.width / scale,
    h: r.height / scale,
  };
}

const center = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

function fade(el, from, to, start, end) {
  const frames = [{ opacity: from, offset: 0 }];
  if (start > 0) frames.push({ opacity: from, offset: start });
  frames.push({ opacity: to, offset: end });
  if (end < 1) frames.push({ opacity: to, offset: 1 });
  return frames;
}

/**
 * Runs the transition. Both screens must be laid out (not hidden) and at
 * rest before calling. Resolves when it has finished.
 *
 * @param {object} p
 * @param {HTMLElement} p.stage
 * @param {HTMLElement} p.focusedCard   the picked team's wheel card
 * @param {HTMLElement[]} p.otherCards  the rest of the wheel cards
 * @param {HTMLElement[]} p.tiles       the team's character tiles
 * @param {HTMLElement[]} p.wheelChrome wheel-only elements to fade out
 * @param {HTMLElement[]} p.selectChrome select-only elements to fade in
 * @param {boolean} p.reverse           true when going back to the wheel
 */
export function runTeamTransition({ stage, focusedCard, otherCards, tiles, wheelChrome, selectChrome, reverse }) {
  if (reducedMotion.matches) return Promise.resolve();

  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / stage.offsetWidth;
  const timing = { duration: DURATION, easing: EASE, fill: 'both', direction: reverse ? 'reverse' : 'normal' };

  const overlay = document.createElement('div');
  overlay.className = 'transition-layer';
  stage.append(overlay);

  const animations = [];
  const sourceLetters = [...focusedCard.querySelectorAll('.team-acronym > span')];
  sourceLetters.forEach((span) => (span.style.visibility = 'hidden'));

  // Letters fly from the team card to the tiles.
  tiles.forEach((tile, i) => {
    const source = sourceLetters[i];
    const target = tile.querySelector('.tile-letter');
    if (!source || !target) return;

    const from = textBox(source, stageRect, scale);
    const to = textBox(target, stageRect, scale);
    const toC = center(to);
    const color = getComputedStyle(source).color;
    const accent = getComputedStyle(tile).getPropertyValue('--accent').trim() || 'white';

    const clone = document.createElement('span');
    clone.className = 'transition-letter';
    clone.textContent = target.textContent;
    clone.style.left = `${toC.x}px`;
    clone.style.top = `${toC.y}px`;
    clone.style.fontSize = getComputedStyle(target).fontSize;
    overlay.append(clone);

    const at = (dx, dy, s) => `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${s})`;

    // Line the clone up with the real letters by measuring it, rather than
    // predicting it, so it starts and ends exactly on top of them. Left edges
    // are matched (not centers) because the wheel letters' letter-spacing
    // adds space only on their right.
    const align = (goal, dx, dy, s) => {
      clone.style.transform = at(dx, dy, s);
      const got = textBox(clone, stageRect, scale);
      return [dx + goal.x - got.x, dy + center(goal).y - center(got).y];
    };
    const [endX, endY] = align(to, 0, 0, 1);
    const fromC = center(from);
    const ratio = from.h / to.h;
    const [startX, startY] = align(from, endX + fromC.x - toC.x, endY + fromC.y - toC.y, ratio);
    clone.style.transform = '';

    animations.push(
      clone.animate(
        [
          { offset: 0, transform: at(startX, startY, ratio), color, opacity: 1, textShadow: `0 0 0 ${accent}` },
          { offset: 0.12, transform: at(startX, startY, ratio), color, opacity: 1 },
          { offset: 0.6, transform: at(endX, endY, 1), color: 'white', opacity: 1, textShadow: `0 0 30px ${accent}` },
          { offset: 0.75, transform: at(endX, endY, 1), color: 'white', opacity: 1, textShadow: `0 0 30px ${accent}` },
          // End on the idle tile letter: white, faint, no glow.
          { offset: 1, transform: at(endX, endY, 1), color: 'white', opacity: 0.16, textShadow: `0 0 0 ${accent}` },
        ],
        timing,
      ),
    );

    // The tile grows out from behind its letter.
    const t = box(tile, stageRect, scale);
    const pct = (v, total) => `${Math.max(0, (v / total) * 100).toFixed(2)}%`;
    const inset = `inset(${pct(to.y - t.y, t.h)} ${pct(t.x + t.w - (to.x + to.w), t.w)} ${pct(t.y + t.h - (to.y + to.h), t.h)} ${pct(to.x - t.x, t.w)} round 6px)`;
    animations.push(
      tile.animate(
        [
          { offset: 0, clipPath: inset, opacity: 0 },
          { offset: 0.3, clipPath: inset, opacity: 0 },
          { offset: 0.38, clipPath: inset, opacity: 1 },
          { offset: 0.8, clipPath: 'inset(0% 0% 0% 0% round 6px)', opacity: 1 },
          { offset: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', opacity: 1 },
        ],
        timing,
      ),
    );
  });

  // The picked card's frame fades; the other teams push away and fade.
  animations.push(focusedCard.animate(fade(focusedCard, 1, 0, 0, 0.3), timing));
  const focusedY = box(focusedCard, stageRect, scale).y;
  otherCards.forEach((card) => {
    const base = card.style.transform;
    const dir = box(card, stageRect, scale).y < focusedY ? -1 : 1;
    const opacity = Number(card.style.opacity || 1);
    animations.push(
      card.animate(
        [
          { offset: 0, transform: base, opacity },
          { offset: 0.5, transform: `${base} translateY(${dir * PUSH}px)`, opacity: 0 },
          { offset: 1, transform: `${base} translateY(${dir * PUSH}px)`, opacity: 0 },
        ],
        timing,
      ),
    );
  });

  wheelChrome.forEach((el) => animations.push(el.animate(fade(el, 1, 0, 0, 0.35), timing)));
  selectChrome.forEach((el) => animations.push(el.animate(fade(el, 0, 1, 0.55, 1), timing)));

  return Promise.all(animations.map((a) => a.finished.catch(() => {}))).then(() => {
    animations.forEach((a) => a.cancel());
    overlay.remove();
    sourceLetters.forEach((span) => (span.style.visibility = ''));
  });
}

let pickAnimations = [];

// Where in the name the tile's letter should land: the start of the first
// word beginning with it (the "R" of "Lie Ren"), else its first occurrence,
// else -1 (land in the middle).
function landingIndex(name, letter) {
  const want = letter.toLowerCase();
  const word = /\S+/g;
  let m;
  while ((m = word.exec(name))) {
    if (m[0][0].toLowerCase() === want) return m.index;
  }
  return name.toLowerCase().indexOf(want);
}

// The box of characters [start, end) of an element's text, in stage pixels.
function charBox(el, start, end, stageRect, scale) {
  const range = document.createRange();
  range.setStart(el.firstChild, start);
  range.setEnd(el.firstChild, end);
  const r = range.getBoundingClientRect();
  return {
    x: (r.left - stageRect.left) / scale,
    y: (r.top - stageRect.top) / scale,
    w: r.width / scale,
    h: r.height / scale,
  };
}

/**
 * On pick: the tile's letter pops off the card, flies down and lands on its
 * matching letter in the name banner, holds for a beat, then the name
 * expands outward from that letter while the art reveals.
 *
 * @param {object} p
 * @param {HTMLElement} p.stage
 * @param {HTMLElement} p.tile     the picked tile
 * @param {HTMLElement} p.nameEl   the name banner, already holding the name
 */
export function runLetterToName({ stage, tile, nameEl }) {
  pickAnimations.forEach((a) => a.cancel());
  pickAnimations = [];
  stage.querySelectorAll('.pick-layer').forEach((el) => el.remove());
  if (reducedMotion.matches || !nameEl.firstChild) return;

  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / stage.offsetWidth;
  const letter = tile.querySelector('.tile-letter');
  const from = textBox(letter, stageRect, scale);
  const banner = box(nameEl, stageRect, scale);
  const whole = textBox(nameEl, stageRect, scale);
  const name = nameEl.textContent;
  const index = landingIndex(name, letter.textContent);
  const spot = index >= 0 ? charBox(nameEl, index, index + 1, stageRect, scale) : { ...whole, x: whole.x + whole.w / 2, w: 0 };
  const accent = getComputedStyle(tile).getPropertyValue('--accent').trim() || 'white';

  const overlay = document.createElement('div');
  overlay.className = 'transition-layer pick-layer';
  stage.append(overlay);

  const clone = document.createElement('span');
  clone.className = 'transition-letter';
  clone.textContent = letter.textContent;
  const fromC = center(from);
  clone.style.left = `${fromC.x}px`;
  clone.style.top = `${fromC.y}px`;
  clone.style.fontSize = getComputedStyle(letter).fontSize;
  clone.style.color = 'white';
  overlay.append(clone);

  const at = (dx, dy, s) => `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${s})`;
  const glow = (r) => `0 0 ${r}px ${accent}, 0 0 ${r * 2}px ${accent}`;
  const spotC = center(spot);
  const land = index >= 0 ? spot.h / from.h : (whole.h / from.h) * 1.1;
  const dx = spotC.x - fromC.x;
  const dy = spotC.y - fromC.y;
  const timing = { duration: 1250, fill: 'both' };

  // Clip the banner to just the landing letter, then open it out to the
  // whole name. Insets are in px from the banner's own edges.
  const left = Math.max(0, spot.x - banner.x);
  const right = Math.max(0, banner.x + banner.w - (spot.x + spot.w));
  const justLetter = `inset(0 ${right}px 0 ${left}px)`;
  const wholeName = 'inset(0 0px 0 0px)';

  pickAnimations.push(
    clone.animate(
      [
        { offset: 0, transform: at(0, 0, 1), opacity: 1, textShadow: glow(14), easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
        // Pop off the card.
        { offset: 0.14, transform: at(0, -40, 1.3), opacity: 1, textShadow: glow(32), easing: 'cubic-bezier(0.55, 0, 0.75, 0.2)' },
        // Fly down and land, with a little squash on impact.
        { offset: 0.42, transform: `${at(dx, dy, land)} scale(1.12, 0.88)`, opacity: 1, textShadow: glow(24), easing: 'ease-out' },
        { offset: 0.5, transform: at(dx, dy, land), opacity: 1, textShadow: glow(40) },
        // Hold for a beat, then hand over to the banner's own letter.
        { offset: 0.62, transform: at(dx, dy, land), opacity: 1, textShadow: glow(18) },
        { offset: 0.7, transform: at(dx, dy, land), opacity: 0, textShadow: glow(10) },
        { offset: 1, transform: at(dx, dy, land), opacity: 0 },
      ],
      timing,
    ),
    nameEl.animate(
      [
        { offset: 0, clipPath: justLetter, opacity: 0 },
        { offset: 0.6, clipPath: justLetter, opacity: 0 },
        { offset: 0.66, clipPath: justLetter, opacity: 1, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
        { offset: 1, clipPath: wholeName, opacity: 1 },
      ],
      timing,
    ),
  );

  Promise.all(pickAnimations.map((a) => a.finished.catch(() => {}))).then(() => {
    if (!overlay.isConnected) return;
    overlay.remove();
    pickAnimations.forEach((a) => a.cancel());
    pickAnimations = [];
  });
}

/**
 * Title -> team wheel: the logo glides from the middle of the title screen
 * into the corner, the title buttons fade away and the wheel comes in.
 * Both screens must be visible (not hidden) when this runs.
 */
export function runTitleToWheel({ stage, fromLogo, toLogo, titleScreen, wheelScreen }) {
  if (reducedMotion.matches) return Promise.resolve();
  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / stage.offsetWidth;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: (r.left - stageRect.left) / scale,
      y: (r.top - stageRect.top) / scale,
      w: r.width / scale,
      h: r.height / scale,
    };
  };
  const from = box(fromLogo);
  const to = box(toLogo);

  const overlay = document.createElement('div');
  overlay.className = 'transition-layer';
  const clone = document.createElement('img');
  clone.src = toLogo.src;
  clone.alt = '';
  Object.assign(clone.style, {
    position: 'absolute',
    left: `${to.x}px`,
    top: `${to.y}px`,
    width: `${to.w}px`,
    height: `${to.h}px`,
    transformOrigin: '0 0',
  });
  overlay.append(clone);
  stage.append(overlay);
  fromLogo.style.visibility = 'hidden';
  toLogo.style.visibility = 'hidden';

  const s = from.h / to.h;
  const anims = [
    clone.animate(
      [
        { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${s})` },
        { transform: `translate(${from.x - to.x}px, ${from.y - to.y - 30}px) scale(${s * 1.04})`, offset: 0.18 },
        { transform: 'none' },
      ],
      { duration: 1000, easing: 'cubic-bezier(0.6, 0, 0.2, 1)', fill: 'both' },
    ),
  ];
  // Title buttons and text fade out quickly.
  [...titleScreen.children].forEach((el) => {
    if (el === fromLogo) return;
    anims.push(el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }],
      { duration: 300, easing: 'ease-in', fill: 'both' }));
  });
  // The wheel screen comes in behind the logo.
  [...wheelScreen.children].forEach((el) => {
    if (el === toLogo) return;
    const heading = el.classList.contains('heading');
    anims.push(el.animate(
      [
        { opacity: 0, transform: heading ? 'translateY(-40px)' : 'scale(0.94)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 550, delay: heading ? 450 : 550, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'both' },
    ));
  });

  return Promise.all(anims.map((a) => a.finished)).then(() => {
    anims.forEach((a) => a.cancel());
    overlay.remove();
    fromLogo.style.visibility = '';
    toLogo.style.visibility = '';
  });
}
