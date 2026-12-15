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

/**
 * On pick: the tile's letter pops off the card, flies down to the name
 * banner and the name expands out of it from the center.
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
  if (reducedMotion.matches) return;

  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / stage.offsetWidth;
  const letter = tile.querySelector('.tile-letter');
  const from = textBox(letter, stageRect, scale);
  const to = textBox(nameEl, stageRect, scale);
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

  const toC = center(to);
  const shrink = (to.h / from.h) * 1.1;
  const at = (dx, dy, s) => `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${s})`;
  const glow = (r) => `0 0 ${r}px ${accent}, 0 0 ${r * 2}px ${accent}`;
  const timing = { duration: 800, easing: EASE, fill: 'both' };

  pickAnimations.push(
    clone.animate(
      [
        { offset: 0, transform: at(0, 0, 1), opacity: 1, textShadow: glow(14) },
        { offset: 0.22, transform: at(0, -30, 1.25), opacity: 1, textShadow: glow(30) },
        { offset: 0.6, transform: at(toC.x - fromC.x, toC.y - fromC.y, shrink), opacity: 1, textShadow: glow(20) },
        { offset: 0.8, transform: at(toC.x - fromC.x, toC.y - fromC.y, shrink), opacity: 0, textShadow: glow(40) },
        { offset: 1, transform: at(toC.x - fromC.x, toC.y - fromC.y, shrink), opacity: 0 },
      ],
      timing,
    ),
    nameEl.animate(
      [
        { offset: 0, clipPath: 'inset(0 50% 0 50%)', opacity: 0 },
        { offset: 0.55, clipPath: 'inset(0 50% 0 50%)', opacity: 1 },
        { offset: 1, clipPath: 'inset(0 0% 0 0%)', opacity: 1 },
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
