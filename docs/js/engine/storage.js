// Local persistence, daily streak tracking, and JSON backup/restore
import { createCardState } from './srs.js';

const STORAGE_KEY = 'zhongwen_path_state_v1';

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function defaultState() {
  return {
    version: 1,
    settings: {
      showPinyin: true,
      showThaiPhonetic: true,
      toneColors: true,
      speechRate: 0.85,
      voiceURI: '',
      dailyGoalReviews: 15,
      freeExplore: false,
    },
    progress: {
      completedLessons: [],
      stage0Steps: [], // ['tones', 'initials', 'finals', 'pairs', 'contrast']
      tonesSpokenOk: [], // [1, 2, 3, 4]
      lessonChecks: {}, // { [lessonId]: { buildersPassed: number[], spokenLines: number[], fallbackQuizPassed: boolean } }
      pinyinDrillsDone: 0,
      toneQuizBest: 0,
      toneQuizCount: 0,
      typingCorrect: 0,
      speakingPractices: 0,
      totalReviews: 0,
      streakDays: 0,
      lastStudyDate: null,
      dailyLog: {}, // { 'YYYY-MM-DD': { reviews: 0, lessons: 0, pinyin: 0, speaking: 0 } }
    },
    srsCards: {}, // { [itemId]: CardState }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    return {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      progress: { ...def.progress, ...(parsed.progress || {}) },
      srsCards: parsed.srsCards || {},
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save state:', err);
  }
}

export function recordActivity(state, type, amount = 1) {
  const today = todayKey();
  if (!state.progress.dailyLog[today]) {
    state.progress.dailyLog[today] = { reviews: 0, lessons: 0, pinyin: 0, speaking: 0 };
  }
  state.progress.dailyLog[today][type] = (state.progress.dailyLog[today][type] || 0) + amount;

  // Update streak
  const last = state.progress.lastStudyDate;
  if (last !== today) {
    if (last) {
      const prev = new Date(last + 'T00:00:00');
      const curr = new Date(today + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / (24 * 60 * 60 * 1000));
      if (diffDays === 1) {
        state.progress.streakDays = (state.progress.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        state.progress.streakDays = 1;
      }
    } else {
      state.progress.streakDays = 1;
    }
    state.progress.lastStudyDate = today;
  }
  saveState(state);
}

export function getTodayLog(state) {
  const today = todayKey();
  return state.progress.dailyLog[today] || { reviews: 0, lessons: 0, pinyin: 0, speaking: 0 };
}

export function enrollLessonItemsInSRS(state, itemIds) {
  let added = 0;
  const now = Date.now();
  for (const id of itemIds) {
    if (!state.srsCards[id]) {
      state.srsCards[id] = createCardState(id, now);
      added++;
    }
  }
  if (added > 0) saveState(state);
  return added;
}

export function exportStateJSON(state) {
  return JSON.stringify(state, null, 2);
}

export function importStateJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object' || !parsed.progress || !parsed.srsCards) {
    throw new Error('ไฟล์ข้อมูลไม่ถูกต้อง');
  }
  const def = defaultState();
  const merged = {
    ...def,
    ...parsed,
    settings: { ...def.settings, ...(parsed.settings || {}) },
    progress: { ...def.progress, ...(parsed.progress || {}) },
    srsCards: parsed.srsCards || {},
  };
  saveState(merged);
  return merged;
}
