// sound-effects.js — tiny WebAudio bleeps, synthesised live. No audio files,
// no network. A mute toggle (M) silences everything.

let audioContext = null;

function tone(frequency, seconds, type = 'sine', gainValue = 0.06, delay = 0) {
  if (!audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

export function unlockAudio(muted) {
  if (muted) return;
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (Factory) audioContext = new Factory();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
}

export const playSound = {
  select(muted) { if (!muted) tone(660, 0.07, 'triangle'); },
  place(muted) { if (!muted) { tone(392, 0.1, 'triangle'); tone(587, 0.12, 'triangle', 0.05, 0.06); } },
  clash(muted) { if (!muted) { tone(140, 0.22, 'sawtooth', 0.05); tone(98, 0.3, 'square', 0.04, 0.05); } },
  hurt(muted) { if (!muted) tone(220, 0.18, 'sawtooth', 0.05); },
  victory(muted) {
    if (muted) return;
    [523, 659, 784, 1047].forEach((note, i) => tone(note, 0.28, 'triangle', 0.07, i * 0.13));
  },
  defeat(muted) {
    if (muted) return;
    [392, 330, 262, 196].forEach((note, i) => tone(note, 0.32, 'sine', 0.07, i * 0.16));
  },
};
