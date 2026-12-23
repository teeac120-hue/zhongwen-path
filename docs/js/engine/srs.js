// SM-2 Spaced Repetition Engine & Tone Utilities

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Create a new SRS card record for a vocab or sentence item.
 */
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
    // Again: reset streak, show again in 10 minutes
    next.repetitions = 0;
    next.interval = 0;
    next.lapses = (card.lapses || 0) + 1;
    next.easeFactor = Math.max(1.3, +(card.easeFactor - 0.2).toFixed(2));
    next.dueAt = now + 10 * 60 * 1000;
    return next;
  }

  // Map 2..4 to SM-2 quality 3..5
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

/**
 * Return due cards sorted with oldest overdue first.
 */
export function getDueCards(cardsMap, now = Date.now()) {
  return Object.values(cardsMap)
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}

/**
 * Preview next interval text in Thai for button labels.
 */
export function previewIntervalLabel(card, rating) {
  const simulated = reviewCard(card, rating, 0);
  if (simulated.interval === 0) return '10 นาที';
  if (simulated.interval === 1) return '1 วัน';
  if (simulated.interval < 30) return `${simulated.interval} วัน`;
  const months = Math.round(simulated.interval / 30);
  return `${months} เดือน`;
}

/**
 * Strip tone diacritics from Pinyin for typing comparison & search.
 */
const TONE_MAP = {
  'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a',
  'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e',
  'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i',
  'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o',
  'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u',
  'ǖ': 'v', 'ǘ': 'v', 'ǚ': 'v', 'ǜ': 'v', 'ü': 'v',
};

export function normalizePinyin(str) {
  return String(str || '')
    .toLowerCase()
    .split('')
    .map((ch) => TONE_MAP[ch] || ch)
    .join('')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Detect tone number (1, 2, 3, 4, or 0 for neutral) of a single Pinyin syllable.
 */
export function detectSyllableTone(syllable) {
  if (/[āēīōūǖ]/.test(syllable)) return 1;
  if (/[áéíóúǘ]/.test(syllable)) return 2;
  if (/[ǎěǐǒǔǚ]/.test(syllable)) return 3;
  if (/[àèìòùǜ]/.test(syllable)) return 4;
  return 0;
}

/**
 * Split a contiguous Mandarin Pinyin word (e.g. "zhōngguó", "Tàiguórén", "xièxie")
 * into individual syllables so every syllable gets its own accurate tone color.
 */
const PINYIN_SYLLABLE_RE =
  /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|uai|uan|ang|eng|ing|ong|iao|ian|ia|ie|iu|in|ua|uo|ui|un|ue|üe|üan|ün|ai|ei|ao|ou|an|en|er|[aoeiuüv])(?:(?=(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aoeiuüv])|$)/i;

// Clean greedy syllable splitter using normalized ASCII finals + initials
const VALID_INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
const VALID_FINALS = [
  'iang', 'iong', 'uang', 'üan', 'van',
  'ang', 'eng', 'ing', 'ong', 'iao', 'ian', 'uai', 'uan',
  'ai', 'ei', 'ao', 'ou', 'an', 'en', 'er',
  'ia', 'ie', 'iu', 'in', 'ua', 'uo', 'ui', 'un', 'ue', 'üe', 've', 'ün', 'vn',
  'a', 'o', 'e', 'i', 'u', 'ü', 'v',
];

export function splitPinyinSyllables(word) {
  const raw = String(word || '');
  if (!raw) return [];
  const norm = raw
    .toLowerCase()
    .split('')
    .map((ch) => TONE_MAP[ch] || ch)
    .join('');

  // Quick helper to test if a slice starting at idx can start a valid syllable
  const matchAt = (pos) => {
    const rest = norm.slice(pos);
    const candidates = [];
    // Try with initial
    for (const init of VALID_INITIALS) {
      if (rest.startsWith(init)) {
        const afterInit = rest.slice(init.length);
        for (const fin of VALID_FINALS) {
          if (afterInit.startsWith(fin)) {
            candidates.push(init.length + fin.length);
          }
        }
        // Special erhua / r-suffix like nǎr / dāihuìr
        if (init === 'r' && pos > 0 && rest.length === 1) {
          candidates.push(1);
        }
      }
    }
    // Try standalone final (no initial, e.g. ai, an, er, e, a, o)
    for (const fin of VALID_FINALS) {
      if (rest.startsWith(fin)) {
        candidates.push(fin.length);
      }
    }
    // Prefer longest match first
    return [...new Set(candidates)].sort((a, b) => b - a);
  };

  // Backtracking exact parse from index 0
  const memo = new Map();
  const solve = (pos) => {
    if (pos === norm.length) return [];
    if (memo.has(pos)) return memo.get(pos);

    // Handle trailing 'r' (erhua, e.g. nǎr, zhèr, huìr) attached to previous syllable
    for (const len of matchAt(pos)) {
      // Also consider absorbing a trailing erhua 'r' if followed by end of word
      const tryLens = [len];
      if (pos + len + 1 === norm.length && norm[pos + len] === 'r') {
        tryLens.unshift(len + 1);
      }
      for (const L of tryLens) {
        const tail = solve(pos + L);
        if (tail !== null) {
          const res = [raw.slice(pos, pos + L), ...tail];
          memo.set(pos, res);
          return res;
        }
      }
    }
    memo.set(pos, null);
    return null;
  };

  const parsed = solve(0);
  return parsed || [raw];
}

/**
 * Render Pinyin string with per-syllable tone-colored <span> tags (safe HTML).
 */
export function formatTonePinyinHTML(pinyin, enabled = true) {
  const escaped = String(pinyin || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  if (!enabled) return escaped;

  return escaped.replace(/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/g, (token) => {
    // Keep English words like Wi-Fi / Logo uncolored if they have no tone mark and fail syllable split
    if (/^(wi|fi|logo|ok)$/i.test(token)) return token;
    const syllables = splitPinyinSyllables(token);
    return syllables
      .map((syl) => {
        const tone = detectSyllableTone(syl.toLowerCase());
        return `<span class="tone-${tone}">${syl}</span>`;
      })
      .join('');
  });
}

/**
 * Simple similarity score (0..100) between expected Chinese text and SpeechRecognition transcript.
 */
export function scoreChineseSpeech(expected, spoken) {
  const clean = (s) => String(s || '').replace(/[^\u4e00-\u9fff0-9]/g, '');
  const a = clean(expected);
  const b = clean(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  // Character overlap / LCS similarity
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const lcs = dp[m][n];
  return Math.round((2 * lcs * 100) / (m + n));
}
