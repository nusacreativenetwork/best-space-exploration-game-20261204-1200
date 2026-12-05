// Starfall Survey — tiny synthesized sounds. One job: bleeps and chimes from
// WebAudio, no audio files, started only after the player first interacts.

let ctx = null;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a silent game still plays.
  }
}

export function unlockAudio() {
  const ac = ensure();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

export function playScanTick() {
  tone(880, 0.08, 'sine', 0.05);
}

export function playDiscovery() {
  tone(523, 0.18, 'sine', 0.09);
  setTimeout(() => tone(784, 0.28, 'sine', 0.09), 130);
  setTimeout(() => tone(1047, 0.4, 'sine', 0.07), 280);
}

export function playThud() {
  tone(110, 0.15, 'triangle', 0.12);
}

export function playClick() {
  tone(660, 0.06, 'sine', 0.05);
}
