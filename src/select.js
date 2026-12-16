// The character tiles for one team. Hover, focus or a first tap moves the
// cursor; a click, Enter or a second tap activates a tile, and main.js decides
// whether that picks, locks in or is refused (taken by another player).

import { hasCutout } from './teams.js';

export function createSelect(root, { onPreview, onActivate }) {
  let tiles = [];
  let members = [];
  let picked = null;

  function buildTile(member, index, letter) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.style.setProperty('--accent', member.color);
    tile.setAttribute('aria-label', member.name);

    if (hasCutout(member)) {
      const cutout = new Image();
      cutout.className = 'tile-cutout';
      cutout.src = member.cutout;
      cutout.alt = '';
      // Optional framing for art that wasn't made for a tall tile.
      const { x = 50, y = 0, scale = 1 } = member.frame ?? {};
      cutout.style.setProperty('--frame-x', `${x}%`);
      cutout.style.setProperty('--frame-y', `${y}%`);
      cutout.style.setProperty('--frame-scale', scale);
      tile.append(cutout);
    } else {
      tile.classList.add('placeholder');
      const mark = document.createElement('span');
      mark.className = 'tile-mark';
      mark.textContent = '?';
      tile.append(mark);
    }

    const initial = document.createElement('span');
    initial.className = 'tile-letter';
    initial.textContent = letter;
    initial.setAttribute('aria-hidden', 'true');
    tile.append(initial);

    const frame = document.createElement('span');
    frame.className = 'tile-frame';
    tile.append(frame);

    if (member.aiGenerated) {
      const badge = document.createElement('span');
      badge.className = 'tile-badge';
      badge.textContent = 'AI-generated art';
      tile.append(badge);
      tile.setAttribute('aria-label', `${member.name} (AI-generated art)`);
    }

    // One cursor: hovering moves focus, so mouse and keyboard look the same.
    // (Not on touch, where the first tap is the preview.)
    tile.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') tile.focus({ preventScroll: true });
    });
    tile.addEventListener('focus', () => {
      tiles.forEach((t) => t.classList.toggle('cursor', t === tile));
      onPreview(member);
    });
    tile.addEventListener('blur', () => tile.classList.remove('cursor'));
    tile.addEventListener('pointerdown', (event) => {
      // On touch, the first tap only previews.
      tile.dataset.previewOnly =
        event.pointerType === 'touch' && document.activeElement !== tile ? 'true' : '';
    });
    tile.addEventListener('click', () => {
      if (tile.dataset.previewOnly === 'true') {
        tile.dataset.previewOnly = '';
        tile.focus();
        return;
      }
      onActivate(members[index], tile);
    });
    return tile;
  }

  // Marks the active player's pending pick (null clears it).
  function setPicked(member, { flash = true } = {}) {
    const index = members.indexOf(member);
    picked = index === -1 ? null : index;
    tiles.forEach((tile, i) => i !== picked && tile.classList.remove('picked'));
    if (picked === null) return null;
    if (flash) {
      tiles[picked].classList.remove('picked');
      void tiles[picked].offsetWidth; // restart the reveal flash on a re-pick
    }
    tiles[picked].classList.add('picked');
    return tiles[picked];
  }

  // Shows which tiles are locked in, and by whom: owner(member) returns a
  // player or null.
  function setOwners(owner) {
    tiles.forEach((tile, i) => {
      const player = owner(members[i]);
      tile.classList.toggle('taken', Boolean(player));
      tile.querySelector('.tile-owner')?.remove();
      if (!player) {
        tile.style.removeProperty('--owner');
        return;
      }
      tile.style.setProperty('--owner', player.color);
      const tag = document.createElement('span');
      tag.className = 'tile-owner';
      tag.textContent = player.label;
      tile.append(tag);
    });
  }

  function move(delta) {
    const current = tiles.indexOf(document.activeElement);
    const from = current === -1 ? (picked ?? 0) : current;
    const next = (from + delta + tiles.length) % tiles.length;
    tiles[next].focus();
  }

  return {
    // Shows a team's members as tiles.
    show(team, { focus = true } = {}) {
      members = team.members;
      picked = null;
      tiles = members.map((member, i) => buildTile(member, i, team.acronym[i] ?? member.name[0]));
      root.replaceChildren(...tiles);
      if (focus) tiles[0].focus({ preventScroll: true });
    },
    focusFirst: () => tiles[0]?.focus({ preventScroll: true }),
    tiles: () => tiles,
    move,
    setPicked,
    setOwners,
    tileFor: (member) => tiles[members.indexOf(member)] ?? null,
  };
}
