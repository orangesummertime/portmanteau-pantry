// Tiny WebAudio beeps, all synthesized in code — no sound files. The pantry
// stays silent until the player first interacts, as browsers require.
let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function beep(frequency, seconds, type, gainValue, delay = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  } catch {
    // Sound is garnish: a failed beep never breaks the game.
  }
}

export function soundPick() {
  beep(520, 0.08, 'sine', 0.08);
}

export function soundCorrect() {
  beep(523.25, 0.12, 'sine', 0.1);
  beep(659.25, 0.12, 'sine', 0.1, 0.1);
  beep(783.99, 0.2, 'sine', 0.1, 0.2);
}

export function soundWrong() {
  beep(220, 0.18, 'sawtooth', 0.05);
  beep(174, 0.24, 'sawtooth', 0.05, 0.12);
}

export function soundTick() {
  beep(880, 0.05, 'square', 0.03);
}

export function soundOver() {
  beep(392, 0.14, 'sine', 0.1);
  beep(523.25, 0.14, 'sine', 0.1, 0.13);
  beep(659.25, 0.22, 'sine', 0.1, 0.26);
}
