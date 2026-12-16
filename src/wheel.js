// The team wheel: a vertical stack of team cards that cycles up and down.
// The centered card is the focused team; picking it opens its character tiles.

const VISIBLE = 2; // cards shown above and below the focused one
const SPACING = 175; // px between card centers on the stage

export function createWheel(root, teams, { onFocus, onPick }) {
  let focus = 0;
  let wheelLock = 0;

  const cards = teams.map((team, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'team-card';
    card.style.setProperty('--team-a', team.colors[0]);
    card.style.setProperty('--team-b', team.colors[team.colors.length - 1]);
    card.setAttribute('aria-label', `Team ${team.acronym} (${team.spoken})`);

    const letters = document.createElement('span');
    letters.className = 'team-acronym';
    team.acronym.split('').forEach((letter, i) => {
      const span = document.createElement('span');
      span.textContent = letter;
      span.style.color = team.members[i]?.color ?? team.colors[i % team.colors.length];
      letters.append(span);
    });

    const spoken = document.createElement('span');
    spoken.className = 'team-spoken';
    spoken.textContent = `"${team.spoken}"`;

    card.append(letters, spoken);
    card.addEventListener('click', () => {
      if (index === focus) onPick(teams[focus]);
      else setFocus(index);
    });
    root.append(card);
    return card;
  });

  // Signed distance from the focused card, wrapping around the wheel.
  function offsetOf(index) {
    const n = teams.length;
    let offset = (index - focus) % n;
    if (offset > n / 2) offset -= n;
    if (offset < -n / 2) offset += n;
    return offset;
  }

  // Position a card at an offset from the focused slot.
  function place(card, offset) {
    const distance = Math.abs(offset);
    const hidden = distance > VISIBLE;
    card.style.transform = `translate(-50%, -50%) translateY(${offset * SPACING}px) scale(${Math.max(0.2, 1 - distance * 0.2)})`;
    card.style.opacity = hidden ? 0 : 1 - distance * 0.35;
    card.style.zIndex = 10 - distance;
    card.setAttribute('aria-hidden', String(hidden));
  }

  const lastOffsets = new Map();

  function render() {
    cards.forEach((card, index) => {
      const offset = offsetOf(index);
      const previous = lastOffsets.get(card);

      // A card that wraps from one end of the wheel to the other jumps,
      // hidden, to just beyond its new end, then rolls in from there like
      // its neighbors, instead of sweeping across the whole wheel.
      if (previous !== undefined && Math.abs(offset - previous) > teams.length / 2) {
        card.style.transition = 'none';
        place(card, offset + Math.sign(offset || -previous));
        void card.offsetWidth;
        card.style.transition = '';
      }

      place(card, offset);
      lastOffsets.set(card, offset);
      card.classList.toggle('focused', offset === 0);
      card.tabIndex = offset === 0 ? 0 : -1;
    });
  }

  function setFocus(index) {
    const n = teams.length;
    focus = ((index % n) + n) % n;
    render();
    cards[focus].focus({ preventScroll: true });
    onFocus(teams[focus]);
  }

  const step = (delta) => setFocus(focus + delta);

  root.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const now = performance.now();
      if (now < wheelLock || Math.abs(event.deltaY) < 4) return;
      wheelLock = now + 220;
      step(Math.sign(event.deltaY));
    },
    { passive: false },
  );

  let touchY = null;
  root.addEventListener('touchstart', (event) => {
    touchY = event.touches[0].clientY;
  });
  root.addEventListener('touchmove', (event) => {
    if (touchY === null) return;
    const dy = event.touches[0].clientY - touchY;
    if (Math.abs(dy) > 50) {
      step(dy < 0 ? 1 : -1);
      touchY = event.touches[0].clientY;
    }
  });
  root.addEventListener('touchend', () => {
    touchY = null;
  });

  return {
    step,
    pick: () => onPick(teams[focus]),
    // Called when the wheel screen is shown.
    show: () => setFocus(focus),
    // Turns the wheel to a team without opening it.
    focusTeam: (team) => setFocus(teams.indexOf(team)),
    // The focused card and the others, for the open/close transition.
    elements: () => ({
      focused: cards[focus],
      others: cards.filter((_, i) => i !== focus),
    }),
  };
}
