// Web Audio API synthesizer for tone pitch contours and subtle quiz feedback

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/**
 * Play a smooth synthetic pitch glide illustrating Mandarin tones 1..4 or 0 (neutral).
 */
export function playToneContour(tone) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';

  // Pitch levels on 5-level Chao scale (Hz)
  const L1 = 190;
  const L2 = 220;
  const L3 = 260;
  const L4 = 300;
  const L5 = 350;

  const dur = tone === 0 ? 0.16 : 0.48;

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
  gain.gain.setValueAtTime(0.18, now + dur - 0.06);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  if (tone === 1) {
    // 55 high flat
    osc.frequency.setValueAtTime(L5, now);
    osc.frequency.linearRampToValueAtTime(L5, now + dur);
  } else if (tone === 2) {
    // 35 rising
    osc.frequency.setValueAtTime(L3, now);
    osc.frequency.exponentialRampToValueAtTime(L5, now + dur);
  } else if (tone === 3) {
    // 214 dipping
    osc.frequency.setValueAtTime(L2, now);
    osc.frequency.exponentialRampToValueAtTime(L1, now + dur * 0.45);
    osc.frequency.exponentialRampToValueAtTime(L4, now + dur);
  } else if (tone === 4) {
    // 51 sharp fall
    osc.frequency.setValueAtTime(L5, now);
    osc.frequency.exponentialRampToValueAtTime(L1, now + dur);
  } else {
    // Neutral: short mid
    osc.frequency.setValueAtTime(L3, now);
  }

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playFeedbackChime(isCorrect) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';

  if (isCorrect) {
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  } else {
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(185, now + 0.18);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }
}
