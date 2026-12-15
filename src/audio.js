// Music and voice playback with a remembered mute setting.
const MUTE_KEY = 'rwby-select-muted';

let muted = localStorage.getItem(MUTE_KEY) === 'true';
let music = null;
let voice = null;
const listeners = new Set();

function stop(audio) {
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
}

export function playMusic(src, volume = 0.5) {
  if (music && music.dataset.src === src) return;
  stop(music);
  music = new Audio(src);
  music.dataset.src = src;
  music.volume = volume;
  music.loop = true;
  music.muted = muted;
  music.play().catch(() => {});
}

export function playVoice(src) {
  stop(voice);
  if (!src) return;
  voice = new Audio(src);
  voice.muted = muted;
  voice.play().catch(() => {});
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  localStorage.setItem(MUTE_KEY, String(muted));
  if (music) music.muted = muted;
  if (voice) voice.muted = muted;
  listeners.forEach((fn) => fn(muted));
}

export function onMuteChange(fn) {
  listeners.add(fn);
}
