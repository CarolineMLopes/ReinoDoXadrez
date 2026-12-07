// Sons sintetizados (sem arquivos) e narração com a voz do aparelho.
import { store } from './store.js';
import { plain } from './dom.js';

let ac = null;

function tone(freq, start, dur, { type = 'sine', vol = .12, slide } = {}) {
  const t = ac.currentTime + start;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur);
}

const SOUNDS = {
  move: () => tone(300, 0, .09, { type: 'triangle', slide: 180 }),
  capture: () => { tone(220, 0, .1, { type: 'square', vol: .06, slide: 110 }); tone(140, .04, .12, { type: 'triangle' }); },
  tap: () => tone(520, 0, .06, { vol: .07 }),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .2)),
  soft: () => tone(330, 0, .22, { type: 'triangle', vol: .09, slide: 280 }),
  check: () => [740, 620].forEach((f, i) => tone(f, i * .1, .14, { type: 'triangle' })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .13, .32)),
};

export function play(name) {
  if (!store.settings.sound) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') ac.resume();
    SOUNDS[name]?.();
  } catch { /* aparelho sem áudio: segue em silêncio */ }
}

export const canSpeak = 'speechSynthesis' in window;

export function speak(text) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(plain(text));
  u.lang = 'pt-BR';
  u.rate = .95;
  const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === 'pt-BR');
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

export function hush() { if (canSpeak) speechSynthesis.cancel(); }
