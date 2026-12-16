import '@fontsource/cinzel/500.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/josefin-sans/300.css';
import '@fontsource/josefin-sans/400.css';
import './style.css';
import { teams, effectFor } from './teams.js';
import { fitStage } from './stage.js';
import { playMusic, playVoice, isMuted, setMuted, onMuteChange } from './audio.js';
import { sfx } from './sfx.js';
import { colorFor } from './colors.js';
import { createParticles } from './particles.js';
import { createWheel } from './wheel.js';
import { createSelect } from './select.js';
import { runTeamTransition, runLetterToName, runTitleToWheel } from './transition.js';

const $ = (selector) => document.querySelector(selector);

const INTRO = 'audio/intro.m4a';
// Player-slot portrait size and the width every cutout is exported at.
const PORTRAIT = 64;
const CUTOUT_WIDTH = 540;
const TITLE_EFFECT = effectFor(teams[0]);
// Inside a team the particles are a gentle backdrop: few, slow, fading in.
const TEAM_PARTICLES = { count: 22, speed: 0.45, fadeIn: 900 };

// Up to four players pick in turn. A pick is pending until the player locks
// it in; then the next open slot takes the cursor. Clicking a slot hands the
// cursor to that player, which also reopens a locked pick for swapping.
const players = [
  { label: 'P1', color: '#ff3b3b' },
  { label: 'P2', color: '#3b9bff' },
  { label: 'P3', color: '#3bd46a' },
  { label: 'P4', color: '#ffc23b' },
].map((player) => ({ ...player, team: null, member: null, locked: false }));
let active = 0; // index of the player with the cursor, -1 when all are locked in
let busy = false; // true during the short lock-in beat

// No context menu or image dragging, so it feels like a game.
document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('dragstart', (event) => event.preventDefault());

const stage = $('#stage');
fitStage(stage);

const activePlayer = () => players[active] ?? null;
const ownerOf = (member) => players.find((p) => p.locked && p.member === member) ?? null;

// The active player's cursor color and tag.
function setActive(index) {
  active = index;
  const player = activePlayer();
  stage.style.setProperty('--player', player?.color ?? '#888');
  stage.style.setProperty('--player-label', player ? `"${player.label}"` : '""');
  stage.classList.toggle('all-locked', !player);
  renderSlots();
  syncSelect();
}

// The next player without a locked pick, after the current one.
function nextOpen(from) {
  for (let step = 1; step <= players.length; step++) {
    const index = (from + step) % players.length;
    if (!players[index].locked) return index;
  }
  return -1;
}
const particles = createParticles($('#particles'));

const screens = {
  title: $('#title-screen'),
  wheel: $('#wheel-screen'),
  select: $('#select-screen'),
  team: $('#team-screen'),
};
let current = 'title';
let currentTeam = null;
let lastTeam = null; // for the wheel scroll sound
let lastPreview = null; // for the cursor sound

function showScreen(name, { intro = true } = {}) {
  current = name;
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
    el.classList.toggle('intro', intro && key === name);
  }
  stage.dataset.screen = name;
}

// Bottom stripe in the character's colors.
function setStripe(member) {
  const stripe = $('#stripe');
  // Keep the last color while fading out; a registered --stripe-color eases
  // from one character's color to the next.
  if (member) stripe.style.setProperty('--stripe-color', member.color);
  stripe.classList.toggle('active', Boolean(member));
}

function slotStatus(player, index) {
  if (player.locked) return `${player.team.acronym} · Ready`;
  if (index === active) {
    if (!player.member) return 'Choosing…';
    return player.team === currentTeam ? 'Ready?' : `${player.team.acronym} · Ready?`;
  }
  if (player.member) return 'Ready?';
  return 'Open';
}

function renderSlots({ justLocked = -1 } = {}) {
  const root = $('#player-slots');
  root.replaceChildren(
    ...players.map((player, index) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'player-slot';
      slot.classList.toggle('active', index === active);
      slot.classList.toggle('locked', player.locked);
      slot.classList.toggle('pending', Boolean(player.member) && !player.locked);
      slot.classList.toggle('just-locked', index === justLocked);
      slot.style.setProperty('--slot-player', player.color);
      if (player.member) slot.style.setProperty('--accent', player.member.color);
      slot.title = player.locked ? `Swap ${player.label}'s pick` : `${player.label} picks`;

      const portrait = document.createElement('span');
      portrait.className = 'slot-portrait';
      if (player.member?.cutout) {
        const img = new Image();
        img.src = player.member.cutout;
        img.alt = '';
        // Center on the face, sized so it fills about half the portrait.
        const [fx, fy, fw] = player.member.face ?? [270, 130, 130];
        const scale = (PORTRAIT * 0.5) / fw;
        img.style.width = `${CUTOUT_WIDTH * scale}px`;
        img.style.left = `${PORTRAIT / 2 - fx * scale}px`;
        img.style.top = `${PORTRAIT / 2 - fy * scale}px`;
        portrait.append(img);
      } else {
        portrait.textContent = player.member ? '?' : '';
      }

      const text = document.createElement('span');
      text.className = 'slot-text';
      const label = document.createElement('span');
      label.className = 'slot-label';
      label.textContent = player.label;
      const name = document.createElement('span');
      name.className = 'slot-name';
      name.textContent = player.member?.name ?? '';
      const status = document.createElement('span');
      status.className = 'slot-status';
      status.textContent = slotStatus(player, index);
      text.append(name, status);

      slot.append(label, portrait, text);
      slot.addEventListener('click', () => takeSlot(index));
      return slot;
    }),
  );
  renderPrompt();
}

// The line under the name: whose turn it is, or the lock-in button.
function renderPrompt() {
  const prompt = $('#lock-prompt');
  const player = activePlayer();
  prompt.replaceChildren();
  prompt.style.setProperty('--slot-player', player?.color ?? '#888');
  if (!player) {
    prompt.textContent = 'Everyone is ready. Click a slot to swap.';
  } else if (player.member && player.team === currentTeam && !busy) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'lock-button';
    button.textContent = `${player.label} Ready`;
    button.addEventListener('click', lockIn);
    const hint = document.createElement('span');
    hint.textContent = 'Enter or click again · Esc to cancel';
    prompt.append(button, hint);
  } else if (!busy) {
    prompt.textContent = `${player.label}, choose your character`;
  }
}

// Brings the tiles in line with the players: who owns what, and the active
// player's pending pick on this team.
function syncSelect() {
  if (!currentTeam) return;
  select.setOwners(ownerOf);
  const player = activePlayer();
  if (player?.member && ownerOf(player.member)) {
    player.member = null; // someone else locked it in meanwhile
    player.team = null;
  }
  const pending = player && player.team === currentTeam ? player.member : null;
  select.setPicked(pending, { flash: false });
  $('#name').textContent = pending?.name ?? '';
  setStripe(pending);
  renderPrompt();
}

// Hands the cursor to a player; a locked pick is reopened to swap.
// Hands the cursor to a player; a locked pick is reopened to swap, on its
// own team with the pick under the cursor (Back leads to the other teams).
function takeSlot(index) {
  if (busy || current === 'transition' || current === 'title') return;
  if (index === active && current !== 'team') return;
  // Leaving a pick pending is confusing, so switching players readies it.
  const leaving = activePlayer();
  const autoReady = leaving && leaving.member && !leaving.locked && !ownerOf(leaving.member);
  if (autoReady) leaving.locked = true;
  const player = players[index];
  player.locked = false;
  if (autoReady) sfx.lock();
  else sfx.cursor();
  setActive(index);
  if (player.team) snapToTeam(player.team, player.member);
  else if (current !== 'wheel') openWheel();
}

async function snapToTeam(team, member) {
  wheel.focusTeam(team);
  if (current === 'wheel') {
    await openTeam(team);
  } else if (currentTeam !== team || current !== 'select') {
    currentTeam = team;
    particles.set(effectFor(team), TEAM_PARTICLES);
    if (team.music) playMusic(team.music);
    select.show(team, { focus: false });
    showScreen('select');
    syncSelect();
  }
  lastPreview = member;
  select.tileFor(member)?.focus({ preventScroll: true });
  renderSlots();
}

// The finished team: everyone's picks side by side, with the new acronym.
function showDreamTeam() {
  playVoice(null);
  setStripe(null);
  const picks = players.filter((p) => p.locked);
  const acronym = $('#dream-acronym');
  acronym.replaceChildren(
    ...picks.map((p, i) => {
      const letter = document.createElement('span');
      letter.textContent = p.letter;
      letter.style.color = p.member.color;
      letter.style.animationDelay = `${0.5 + i * 0.12}s`;
      return letter;
    }),
  );
  $('#dream-members').replaceChildren(
    ...picks.map((p, i) => {
      const card = document.createElement('figure');
      card.className = 'dream-card';
      card.style.setProperty('--accent', p.member.color);
      card.style.setProperty('--owner', p.color);
      card.style.animationDelay = `${i * 0.12}s`;
      if (p.member.cutout) {
        const img = new Image();
        img.src = p.member.cutout;
        img.alt = '';
        const { x = 50, y = 0, scale = 1 } = p.member.frame ?? {};
        img.style.setProperty('--frame-x', `${x}%`);
        img.style.setProperty('--frame-y', `${y}%`);
        img.style.setProperty('--frame-scale', scale);
        card.append(img);
      } else {
        const mark = document.createElement('span');
        mark.className = 'tile-mark';
        mark.textContent = '?';
        card.append(mark);
      }
      const tag = document.createElement('span');
      tag.className = 'tile-owner';
      tag.textContent = p.label;
      const name = document.createElement('figcaption');
      name.textContent = p.member.name;
      card.append(tag, name);
      return card;
    }),
  );
  // The dream team gets the full treatment: every member's color, at full strength.
  particles.set({ kind: 'motes', colors: picks.map((p) => p.member.color) }, { fadeIn: 600 });
  sfx.fanfare();
  showScreen('team');
  revealColor(picks);
}

// After the letters land, shuffle them (and the cards) into the order that
// spells a color, then name it.
let colorTimer = 0;
function revealColor(picks) {
  const line = $('#dream-color');
  line.classList.remove('shown');
  clearTimeout(colorTimer);
  const result = colorFor(picks.map((p) => p.letter));
  line.querySelector('.dream-color-name').textContent = result.name ? `"${result.name}"` : 'Beyond color';
  line.querySelector('.dream-color-note').textContent = result.partial ? 'close enough' : '';
  line.style.setProperty('--swatch', result.hex ?? 'transparent');
  colorTimer = setTimeout(() => {
    if (current !== 'team') return;
    const moved = result.order && result.order.some((from, to) => from !== to);
    if (moved) {
      reorder($('#dream-acronym'), result.order);
      reorder($('#dream-members'), result.order);
    }
    colorTimer = setTimeout(() => {
      if (current !== 'team') return;
      line.classList.add('shown');
      if (result.name) setStripe({ color: result.hex });
      burstFrom(line, result.name ? [result.hex, '#ffffff'] : picks.map((p) => p.member.color));
      sfx.reveal();
    }, moved ? 650 : 0);
  }, 1700);
}

function burstFrom(el, colors) {
  const box = el.getBoundingClientRect();
  const frame = stage.getBoundingClientRect();
  const scale = stageScale();
  particles.burst(colors, {
    x: (box.left + box.width / 2 - frame.left) / scale,
    y: (box.top + box.height / 2 - frame.top) / scale,
  });
}

// Put a container's children in `order` and glide each from where it was.
function reorder(container, order) {
  const items = [...container.children];
  const before = items.map((el) => el.getBoundingClientRect());
  container.replaceChildren(...order.map((i) => items[i]));
  const scale = before.length ? stageScale() : 1;
  items.forEach((el, i) => {
    const after = el.getBoundingClientRect();
    const dx = (before[i].left - after.left) / scale;
    if (!dx) return;
    el.animate(
      [
        { transform: `translate(${dx}px, 0)` },
        { transform: `translate(${dx * 0.5}px, -40px)`, offset: 0.5 },
        { transform: 'none' },
      ],
      { duration: 600, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
    );
  });
}

function stageScale() {
  return parseFloat(getComputedStyle(stage).getPropertyValue('--scale')) || 1;
}

function startOver() {
  if (busy) return;
  clearTimeout(colorTimer);
  setStripe(null);
  particles.settle();
  players.forEach((p) => Object.assign(p, { team: null, member: null, letter: null, locked: false }));
  sfx.back();
  setActive(0);
  showScreen('wheel');
  wheel.show();
}

function pick(member, tile) {
  const player = activePlayer();
  player.team = currentTeam;
  player.member = member;
  player.letter = currentTeam.acronym[currentTeam.members.indexOf(member)] ?? member.name[0];
  playVoice(member.voice);
  sfx.pick();
  setStripe(member);
  select.setPicked(member);
  const name = $('#name');
  name.textContent = member.name;
  runLetterToName({ stage, tile, nameEl: name });
  renderSlots();
}

function cancelPick() {
  if (busy) return true;
  const player = activePlayer();
  if (!player?.member || player.team !== currentTeam) return false;
  player.member = null;
  player.team = null;
  playVoice(null);
  sfx.back();
  select.setPicked(null);
  $('#name').textContent = '';
  setStripe(null);
  renderSlots();
  return true;
}

function lockIn() {
  const player = activePlayer();
  if (busy || !player?.member || player.team !== currentTeam) return;
  busy = true;
  player.locked = true;
  sfx.lock();
  const tile = select.tileFor(player.member);
  select.setPicked(null);
  select.setOwners(ownerOf);
  tile?.classList.add('locking');
  // No cursor, hover or keys from here until the wheel is back for the next
  // player.
  stage.classList.add('between-turns');
  document.activeElement?.blur();
  renderSlots({ justLocked: active });
  // A beat on the locked pick, then the next player starts at the teams, or
  // everyone is in and the team is revealed.
  setTimeout(async () => {
    busy = false;
    tile?.classList.remove('locking');
    const next = nextOpen(active);
    setActive(next);
    if (next === -1) showDreamTeam();
    else await openWheel();
    stage.classList.remove('between-turns');
  }, 900);
}

function refuse(tile) {
  sfx.deny();
  tile.classList.remove('refused');
  void tile.offsetWidth;
  tile.classList.add('refused');
}

const wheel = createWheel($('#wheel'), teams, {
  onFocus: (team) => {
    if (lastTeam && team !== lastTeam) sfx.scroll();
    lastTeam = team;
  },
  onPick: (team) => openTeam(team),
});

const select = createSelect($('#tiles'), {
  // The name stays hidden until a pick, so the letter-to-name reveal lands.
  onPreview: (member) => {
    if (member !== lastPreview) sfx.cursor();
    lastPreview = member;
  },
  onActivate: (member, tile) => {
    if (busy) return;
    const player = activePlayer();
    if (!player || ownerOf(member)) refuse(tile);
    else if (player.member === member && player.team === currentTeam) lockIn();
    else pick(member, tile);
  },
});

// Runs the wheel <-> tiles transition with both screens visible.
async function transition(reverse) {
  current = 'transition';
  stage.classList.add('transitioning');
  for (const el of [screens.wheel, screens.select]) {
    el.hidden = false;
    el.classList.remove('intro');
  }
  const { focused, others } = wheel.elements();
  await runTeamTransition({
    stage,
    focusedCard: focused,
    otherCards: others,
    tiles: select.tiles(),
    wheelChrome: [...screens.wheel.querySelectorAll('.hint')],
    selectChrome: [...screens.select.querySelectorAll('#back-button, #name, #lock-prompt')],
    reverse,
  });
  stage.classList.remove('transitioning');
}

async function openTeam(team) {
  if (current !== 'wheel' || busy) return;
  currentTeam = team;
  particles.set(effectFor(team), TEAM_PARTICLES);
  if (team.music) playMusic(team.music);
  select.show(team, { focus: false });
  syncSelect();
  lastPreview = team.members[0];
  sfx.open();
  await transition(false);
  showScreen('select', { intro: false });
  select.focusFirst();
}

async function openWheel() {
  if (busy) return;
  particles.settle();
  playVoice(null);
  setStripe(null);
  const animate = current === 'select';
  if (animate) {
    sfx.back();
    wheel.show();
    await transition(true);
  }
  showScreen('wheel', { intro: !animate });
  wheel.show();
}

// The Start press: a light glints across the button like a blade and a
// slash streaks across the screen.
function bladeSlash(button) {
  button.classList.add('slashed');
  const slash = document.createElement('div');
  slash.className = 'blade-slash';
  slash.style.top = `${button.offsetTop + button.offsetHeight / 2 - 3}px`;
  const flash = document.createElement('div');
  flash.className = 'blade-flash';
  stage.append(flash, slash);
  setTimeout(() => {
    slash.remove();
    flash.remove();
  }, 900);
  return new Promise((resolve) => setTimeout(resolve, 280));
}

async function start() {
  if (current !== 'title') return;
  // Browsers only allow audio after the visitor interacts with the page.
  playMusic(INTRO);
  sfx.start();
  current = 'transition';
  particles.settle();
  await bladeSlash($('#start-button'));
  stage.classList.add('transitioning');
  screens.wheel.hidden = false;
  screens.wheel.classList.remove('intro');
  wheel.show();
  await runTitleToWheel({
    stage,
    fromLogo: screens.title.querySelector('.title-logo'),
    toLogo: screens.wheel.querySelector('.corner-logo'),
    titleScreen: screens.title,
    wheelScreen: screens.wheel,
  });
  stage.classList.remove('transitioning');
  showScreen('wheel', { intro: false });
  wheel.show();
}

$('#start-button').addEventListener('click', start);
$('#back-button').addEventListener('click', openWheel);
$('#restart-button').addEventListener('click', startOver);

const muteButton = $('#mute-button');
const renderMute = (muted) => {
  muteButton.classList.toggle('muted', muted);
  muteButton.setAttribute('aria-pressed', String(muted));
};
muteButton.addEventListener('click', () => setMuted(!isMuted()));
onMuteChange(renderMute);
renderMute(isMuted());

const fullscreenButton = $('#fullscreen-button');
const root = document.documentElement;
const canFullscreen = Boolean(root.requestFullscreen || root.webkitRequestFullscreen);
const fullscreenElement = () => document.fullscreenElement ?? document.webkitFullscreenElement;
const toggleFullscreen = () => {
  if (fullscreenElement()) (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
  else (root.requestFullscreen ?? root.webkitRequestFullscreen).call(root)?.catch?.(() => {});
};
const renderFullscreen = () => {
  const on = Boolean(fullscreenElement());
  fullscreenButton.classList.toggle('on', on);
  fullscreenButton.setAttribute('aria-pressed', String(on));
  fullscreenButton.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
  fullscreenButton.title = on ? 'Exit full screen (F)' : 'Full screen (F)';
};
fullscreenButton.hidden = !canFullscreen;
fullscreenButton.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', renderFullscreen);
document.addEventListener('webkitfullscreenchange', renderFullscreen);

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    return;
  }
  if ((event.key === 'f' || event.key === 'F') && canFullscreen) {
    toggleFullscreen();
    return;
  }
  if (stage.classList.contains('between-turns')) {
    event.preventDefault();
    return;
  }
  if (current === 'wheel') {
    if (event.key === 'ArrowUp') wheel.step(-1);
    else if (event.key === 'ArrowDown') wheel.step(1);
    else return;
    event.preventDefault();
  } else if (current === 'select') {
    if (event.key === 'ArrowLeft') select.move(-1);
    else if (event.key === 'ArrowRight') select.move(1);
    else if (event.key === 'Escape' || event.key === 'Backspace') cancelPick() || openWheel();
    else return;
    event.preventDefault();
  }
});

showScreen('title');
particles.set(TITLE_EFFECT);
setActive(0);
$('#start-button').focus();
