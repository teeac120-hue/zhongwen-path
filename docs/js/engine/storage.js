// Multi-Language Persistent Storage (Schema v2) with seamless v1->v2 migration,
// real Streak tracking + weekly Streak Freeze, storage.persist(), and safe error reporting.
import { createCardState } from './srs.js';

const STORAGE_KEY_V2 = 'lingua_path_state_v2';
const STORAGE_KEY_V1 = 'zhongwen_path_state_v1';

let saveErrorHandler = null;

export function setSaveErrorHandler(fn) {
  saveErrorHandler = fn;
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function defaultLanguageState() {
  return {
    settings: {
      showPinyin: true,
      showThaiPhonetic: true,
      toneColors: true,
      speechRate: 0.85,
      voiceURI: '',
      dailyGoalReviews: 15,
      freeExplore: false,
      learningGoal: null, // 'daily' | 'travel' | 'business' | 'casual'
    },
    progress: {
      completedLessons: [],
      stage0Steps: [], // ['tones', 'initials', 'finals', 'pairs', 'contrast']
      tonesSpokenOk: [], // [1, 2, 3, 4]
      contrastPassedIds: [], // persisted contrast drill IDs!
      lessonChecks: {}, // { [lessonId]: { buildersPassed: number[], spokenLines: number[], fallbackQuizPassed: boolean } }
      pinyinDrillsDone: 0,
      toneQuizBest: 0,
      toneQuizCount: 0,
      typingCorrect: 0,
      speakingPractices: 0,
      totalReviews: 0,
      streakDays: 0,
      lastStudyDate: null,
      lastFreezeUsedDate: null,
      lastBackupAt: null,
      dailyLog: {}, // { 'YYYY-MM-DD': { reviews, lessons, pinyin, speaking, practice } }
    },
    srsCards: {},
  };
}

export function defaultRootState() {
  return {
    version: 2,
    activeLang: 'zh',
    uiLang: 'th',
    languages: {
      zh: defaultLanguageState(),
    },
  };
}

// Keep `defaultState()` returning the active language's view-friendly shape while storing v2 cleanly
export function defaultState() {
  return defaultLanguageState();
}

function mergeLangState(partial) {
  const def = defaultLanguageState();
  return {
    settings: { ...def.settings, ...(partial?.settings || {}) },
    progress: {
      ...def.progress,
      ...(partial?.progress || {}),
      contrastPassedIds: Array.isArray(partial?.progress?.contrastPassedIds)
        ? partial.progress.contrastPassedIds
        : [],
      stage0Steps: Array.isArray(partial?.progress?.stage0Steps)
        ? partial.progress.stage0Steps
        : Array.isArray(partial?.progress?.foundationSteps)
        ? partial.progress.foundationSteps
        : [],
    },
    srsCards: partial?.srsCards || {},
  };
}

export function migrateV1ToV2(v1) {
  const root = defaultRootState();
  root.languages.zh = mergeLangState(v1);
  return root;
}

export function loadRootState() {
  if (typeof localStorage === 'undefined') return defaultRootState();
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      const def = defaultRootState();
      const activeLang = parsed.activeLang || 'zh';
      const languages = { ...def.languages };
      for (const [code, langData] of Object.entries(parsed.languages || {})) {
        languages[code] = mergeLangState(langData);
      }
      if (!languages[activeLang]) languages[activeLang] = defaultLanguageState();
      return {
        version: 2,
        activeLang,
        uiLang: parsed.uiLang || 'th',
        languages,
      };
    }

    // Auto-migrate v1 state cleanly without losing a single card or lesson
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1);
      const migrated = migrateV1ToV2(v1);
      saveRootState(migrated);
      return migrated;
    }
  } catch (err) {
    console.error('Failed to load state:', err);
  }
  return defaultRootState();
}

export function saveRootState(root) {
  if (typeof localStorage === 'undefined') return true;
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(root));
    return true;
  } catch (err) {
    console.error('Failed to save state:', err);
    if (saveErrorHandler) {
      saveErrorHandler('ไม่สามารถบันทึกความคืบหน้าลงเบราว์เซอร์ได้ (พื้นที่เต็มหรือเปิดโหมดไม่ระบุตัวตน) กรุณาดาวน์โหลดไฟล์สำรอง JSON');
    }
    return false;
  }
}

let cachedRoot = null;

export function getRootState() {
  if (!cachedRoot) cachedRoot = loadRootState();
  return cachedRoot;
}

export function loadState(langCode = null) {
  const root = loadRootState();
  cachedRoot = root;
  const code = langCode || root.activeLang || 'zh';
  if (!root.languages[code]) root.languages[code] = defaultLanguageState();
  return root.languages[code];
}

export function saveState(langState, langCode = null) {
  const root = getRootState();
  const code = langCode || root.activeLang || 'zh';
  root.languages[code] = langState;
  return saveRootState(root);
}

export async function requestPersistentStorage() {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Record substantive learning activity and update Streak cleanly.
 * Note: passive audio listens should NOT call this with countsForStreak=true.
 * Includes 1x weekly Streak Freeze (if missed exactly 1 day and freeze unused in last 7 days).
 */
export function recordActivity(state, type, amount = 1, { countsForStreak = true, now = new Date() } = {}) {
  const today = todayKey(now);
  if (!state.progress.dailyLog[today]) {
    state.progress.dailyLog[today] = { reviews: 0, lessons: 0, pinyin: 0, speaking: 0, practice: 0 };
  }
  state.progress.dailyLog[today][type] = (state.progress.dailyLog[today][type] || 0) + amount;

  if (countsForStreak) {
    const last = state.progress.lastStudyDate;
    if (last !== today) {
      if (last) {
        const prev = new Date(last + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / (24 * 60 * 60 * 1000));
        if (diffDays === 1) {
          state.progress.streakDays = (state.progress.streakDays || 0) + 1;
        } else if (diffDays === 2) {
          // Check weekly Streak Freeze (grace for 1 missed day)
          const lastFreeze = state.progress.lastFreezeUsedDate;
          const freezeDaysAgo = lastFreeze
            ? Math.round((curr - new Date(lastFreeze + 'T00:00:00')) / (24 * 60 * 60 * 1000))
            : 999;
          if (freezeDaysAgo >= 7 && (state.progress.streakDays || 0) > 0) {
            state.progress.lastFreezeUsedDate = today;
            state.progress.streakDays = (state.progress.streakDays || 0) + 1;
          } else {
            state.progress.streakDays = 1;
          }
        } else if (diffDays > 2) {
          state.progress.streakDays = 1;
        }
      } else {
        state.progress.streakDays = 1;
      }
      state.progress.lastStudyDate = today;
    }
  }
  saveState(state);
}

export function getTodayLog(state, now = new Date()) {
  const today = todayKey(now);
  return state.progress.dailyLog[today] || { reviews: 0, lessons: 0, pinyin: 0, speaking: 0, practice: 0 };
}

export function needsBackupReminder(state, now = Date.now()) {
  const doneCount = (state.progress.completedLessons || []).length;
  const srsCount = Object.keys(state.srsCards || {}).length;
  if (doneCount < 2 && srsCount < 15) return false;
  const last = state.progress.lastBackupAt;
  if (!last) return doneCount >= 3 || srsCount >= 20;
  return now - last > 7 * 24 * 60 * 60 * 1000;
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
  state.progress.lastBackupAt = Date.now();
  saveState(state);
  return JSON.stringify(getRootState(), null, 2);
}

export function importStateJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('ไฟล์ข้อมูลไม่ถูกต้อง');
  }
  let root;
  if (parsed.version === 2 && parsed.languages) {
    root = defaultRootState();
    root.activeLang = parsed.activeLang || 'zh';
    root.uiLang = parsed.uiLang || 'th';
    for (const [code, ldata] of Object.entries(parsed.languages)) {
      root.languages[code] = mergeLangState(ldata);
    }
  } else if (parsed.progress && parsed.srsCards) {
    // Support importing v1 backups seamlessly
    root = migrateV1ToV2(parsed);
  } else {
    throw new Error('รูปแบบไฟล์สำรองไม่ถูกต้อง');
  }
  cachedRoot = root;
  saveRootState(root);
  return root.languages[root.activeLang];
}
