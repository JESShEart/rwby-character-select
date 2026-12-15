import '@fontsource/cinzel/500.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/josefin-sans/300.css';
import '@fontsource/josefin-sans/400.css';
import './style.css';
import { teams, effectFor, DEFAULT_HEADING } from './teams.js';
import { fitStage } from './stage.js';
import { playMusic, playVoice, isMuted, setMuted, onMuteChange } from './audio.js';
import { sfx } from './sfx.js';
import { createParticles } from './particles.js';
import { createWheel } from './wheel.js';
import { createSelect } from './select.js';
import { runTeamTransition, runLetterToName } from './transition.js';

const $ = (selector) => document.querySelector(selector);

const INTRO = 'audio/intro.m4a';
const TITLE_EFFECT = effectFor(teams[0]);

// Player slots. Single player for now; the strip is built to hold up to four
// players who pick in turn.
const players = [{ label: 'P1', color: '#ff3b3b', team: null, member: null }];

// No context menu or image dragging, so it feels like a game.
document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('dragstart', (event) => event.preventDefault());

const stage = $('#stage');
fitStage(stage);

// The active player's cursor color and tag.
function setActivePlayer(player) {
  stage.style.setProperty('--player', player.color);
  stage.style.setProperty('--player-label', `"${player.label}"`);
}
setActivePlayer(players[0]);
const particles = createParticles($('#particles'));

const screens = {
  title: $('#title-screen'),
  wheel: $('#wheel-screen'),
  select: $('#select-screen'),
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

function renderSlots() {
  const root = $('#player-slots');
  root.replaceChildren(
    ...players.map((player) => {
      const slot = document.createElement('div');
      slot.className = 'player-slot';
      slot.style.setProperty('--accent', player.member?.color ?? '#555');
      slot.style.setProperty('--slot-player', player.color);
      const label = document.createElement('span');
      label.className = 'slot-label';
      label.textContent = player.label;
      const pick = document.createElement('span');
      pick.className = 'slot-pick';
      pick.textContent = player.member
        ? `${player.member.name} · ${player.team.acronym}`
        : 'Choosing…';
      slot.append(label, pick);
      return slot;
    }),
  );
}

const wheel = createWheel($('#wheel'), teams, {
  onFocus: (team) => {
    if (lastTeam && team !== lastTeam) sfx.scroll();
    lastTeam = team;
    particles.set(effectFor(team));
  },
  onPick: (team) => openTeam(team),
});

const select = createSelect($('#tiles'), {
  // The name stays hidden until a pick, so the letter-to-name reveal lands.
  onPreview: (member) => {
    if (member !== lastPreview) sfx.cursor();
    lastPreview = member;
  },
  onPick: (member, tile) => {
    players[0].team = currentTeam;
    players[0].member = member;
    playVoice(member.voice);
    sfx.pick();
    setStripe(member);
    const name = $('#name');
    name.textContent = member.name;
    runLetterToName({ stage, tile, nameEl: name });
    renderSlots();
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
    wheelChrome: [...screens.wheel.querySelectorAll('.heading, .hint')],
    selectChrome: [...screens.select.querySelectorAll('.heading, #back-button, #name')],
    reverse,
  });
  stage.classList.remove('transitioning');
}

async function openTeam(team) {
  if (current !== 'wheel') return;
  currentTeam = team;
  $('#select-heading').textContent = team.heading ?? DEFAULT_HEADING;
  $('#name').textContent = '';
  setStripe(null);
  particles.set(effectFor(team));
  if (team.music) playMusic(team.music);
  select.show(team, { focus: false });
  lastPreview = team.members[0];
  sfx.open();
  await transition(false);
  showScreen('select', { intro: false });
  select.focusFirst();
}

async function openWheel() {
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

function start() {
  // Browsers only allow audio after the visitor interacts with the page.
  playMusic(INTRO);
  sfx.start();
  openWheel();
}

$('#start-button').addEventListener('click', start);
$('#back-button').addEventListener('click', openWheel);

const muteButton = $('#mute-button');
const renderMute = (muted) => {
  muteButton.classList.toggle('muted', muted);
  muteButton.setAttribute('aria-pressed', String(muted));
};
muteButton.addEventListener('click', () => setMuted(!isMuted()));
onMuteChange(renderMute);
renderMute(isMuted());

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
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
    else if (event.key === 'Escape' || event.key === 'Backspace') openWheel();
    else return;
    event.preventDefault();
  }
});

showScreen('title');
particles.set(TITLE_EFFECT);
renderSlots();
$('#start-button').focus();
