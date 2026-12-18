let audioCtx = null;
let muted = false;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

async function resumeAudioContext() {
  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
    }
  }
}

function playTone(freq, duration, type = 'sine', gainVal = 0.15, startTime = 0) {
  if (muted) return;
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = gainVal;
  osc.connect(gain).connect(ctx.destination);
  const now = ctx.currentTime + startTime;
  osc.start(now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.stop(now + duration);
}

function playChord(freqs, duration, type = 'sine', gainVal = 0.1) {
  if (muted) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    gain.gain.value = gainVal / freqs.length;
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.stop(now + duration);
  });
}

export function playSnap() {
  playTone(880, 0.08, 'square', 0.12);
  playTone(1320, 0.06, 'square', 0.08, 0.02);
}

export function playChime() {
  playChord([660, 880, 1320], 0.5, 'sine', 0.12);
}

export function playThud() {
  playTone(180, 0.15, 'sawtooth', 0.18);
  playTone(120, 0.2, 'sawtooth', 0.12, 0.03);
}

export function playFlourish() {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const notes = [523, 660, 784, 1047, 1319, 1568];
  notes.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    gain.gain.value = 0.08;
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.stop(now + 1.2);
  });
}

export function playFall() {
  playTone(330, 0.3, 'sine', 0.15);
  playTone(220, 0.4, 'sine', 0.12, 0.1);
  playTone(165, 0.5, 'sine', 0.1, 0.2);
}

export function toggleMute() {
  muted = !muted;
  const btn = document.getElementById('btn-mute');
  if (btn) btn.textContent = muted ? '🔇' : '🔊';
  if (!muted) resumeAudioContext();
  return muted;
}

export function isMuted() {
  return muted;
}

export { resumeAudioContext };