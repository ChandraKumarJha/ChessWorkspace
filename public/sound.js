// sounds.js
let ctx;

function getCtx() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Mobile browsers only allow audio after a user gesture
['pointerdown', 'pointerup', 'keydown'].forEach(type =>
  document.addEventListener(type, getCtx, { capture: true })
);

function tone(freq, duration, delay = 0, type = 'triangle') {
  const ac = getCtx();
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export const sounds = {
  move:    () => tone(300, 0.08),
  capture: () => tone(160, 0.15, 0, 'square'),
  check:   () => { tone(660, 0.1); tone(880, 0.15, 0.1); },
  gameEnd: () => [523, 392, 262].forEach((f, i) => tone(f, 0.25, i * 0.18)),
  illegal: () => tone(110, 0.12, 0, 'sawtooth'),
};