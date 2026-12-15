// The character tiles for one team. Hover, focus or a first tap previews a
// character; a click, Enter or a second tap locks the pick.

import { hasArt } from './teams.js';

export function createSelect(root, { onPreview, onPick }) {
  let tiles = [];
  let members = [];
  let picked = null;

  function buildTile(member, index) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.style.setProperty('--accent', member.color);
    tile.setAttribute('aria-label', member.name);

    if (hasArt(member)) {
      const silhouette = new Image();
      silhouette.className = 'tile-silhouette';
      silhouette.src = member.art.silhouette;
      silhouette.alt = '';
      const portrait = new Image();
      portrait.className = 'tile-portrait';
      portrait.src = member.art.portrait;
      portrait.alt = '';
      tile.append(silhouette, portrait);
      if (member.art.aiGenerated) {
        const badge = document.createElement('span');
        badge.className = 'tile-badge';
        badge.textContent = 'AI-generated art';
        tile.append(badge);
        tile.setAttribute('aria-label', `${member.name} (AI-generated art)`);
      }
    } else {
      tile.classList.add('placeholder');
      const mark = document.createElement('span');
      mark.className = 'tile-mark';
      mark.textContent = '?';
      tile.append(mark);
    }

    tile.addEventListener('pointerenter', () => onPreview(member));
    tile.addEventListener('focus', () => onPreview(member));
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
      lock(index);
    });
    return tile;
  }

  function lock(index) {
    picked = index;
    tiles.forEach((tile, i) => tile.classList.toggle('picked', i === index));
    onPick(members[index]);
  }

  function move(delta) {
    const current = tiles.indexOf(document.activeElement);
    const from = current === -1 ? (picked ?? 0) : current;
    const next = (from + delta + tiles.length) % tiles.length;
    tiles[next].focus();
  }

  return {
    // Shows a team's members as tiles.
    show(team) {
      members = team.members;
      picked = null;
      tiles = members.map(buildTile);
      root.replaceChildren(...tiles);
      tiles[0].focus({ preventScroll: true });
    },
    move,
    pickedMember: () => (picked === null ? null : members[picked]),
  };
}
