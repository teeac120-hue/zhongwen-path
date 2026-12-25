// Language-Agnostic SM-2 Spaced Repetition Engine
// (Re-exports ZH reading helpers from zhPack.js and speech scorer from textCompare.js for compatibility)
import {
  normalizePinyin,
  detectSyllableTone,
  splitPinyinSyllables,
  formatTonePinyinHTML,
} from '../lang/zhPack.js';
import { scoreSpeech } from '../core/textCompare.js';

export { normalizePinyin, detectSyllableTone, splitPinyinSyllables, formatTonePinyinHTML };

export const DAY_MS = 24 * 60 * 60 * 1000;

export function createCardState(itemId, now = Date.now()) {
  return {
    id: itemId,
    repetitions: 0,
    interval: 0, // days
    easeFactor: 2.5,
    dueAt: now,
    lastReviewedAt: null,
    lapses: 0,
  };
}

/**
 * Update a card according to SM-2 quality rating:
 * 1 = Again (ลืม), 2 = Hard (ยาก), 3 = Good (พอจำได้), 4 = Easy (ง่ายมาก)
 */
export function reviewCard(card, rating, now = Date.now()) {
  const next = { ...card, lastReviewedAt: now };

  if (rating <= 1) {
    next.repetitions = 0;
    next.interval = 0;
    next.lapses = (card.lapses || 0) + 1;
    next.easeFactor = Math.max(1.3, +(card.easeFactor - 0.2).toFixed(2));
    next.dueAt = now + 10 * 60 * 1000;
    return next;
  }

  const q = rating === 2 ? 3 : rating === 3 ? 4 : 5;

  if (next.repetitions === 0) {
    next.interval = rating === 4 ? 3 : 1;
  } else if (next.repetitions === 1) {
    next.interval = rating === 2 ? 3 : rating === 4 ? 7 : 6;
  } else {
    const mult = rating === 2 ? 1.2 : rating === 4 ? next.easeFactor * 1.3 : next.easeFactor;
    next.interval = Math.max(1, Math.round(next.interval * mult));
  }

  next.repetitions += 1;
  const newEf = next.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  next.easeFactor = Math.max(1.3, +newEf.toFixed(2));
  next.dueAt = now + next.interval * DAY_MS;
  return next;
}

export function getDueCards(cardsMap, now = Date.now()) {
  return Object.values(cardsMap)
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}

export function previewIntervalLabel(card, rating) {
  const simulated = reviewCard(card, rating, 0);
  if (simulated.interval === 0) return '10 นาที';
  if (simulated.interval === 1) return '1 วัน';
  if (simulated.interval < 30) return `${simulated.interval} วัน`;
  const months = Math.round(simulated.interval / 30);
  return `${months} เดือน`;
}

export function scoreChineseSpeech(expected, spoken) {
  return scoreSpeech(expected, spoken, 'zh');
}
