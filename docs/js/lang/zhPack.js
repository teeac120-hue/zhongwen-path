// Chinese (Mandarin) Language Pack — encapsulates all ZH-specific reading, tone, and comparison rules

const TONE_MAP = {
  'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a',
  'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e',
  'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i',
  'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o',
  'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u',
  'ǖ': 'v', 'ǘ': 'v', 'ǚ': 'v', 'ǜ': 'v', 'ü': 'v',
};

const VALID_INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
const VALID_FINALS = [
  'iang', 'iong', 'uang', 'üan', 'van',
  'ang', 'eng', 'ing', 'ong', 'iao', 'ian', 'uai', 'uan',
  'ai', 'ei', 'ao', 'ou', 'an', 'en', 'er',
  'ia', 'ie', 'iu', 'in', 'ua', 'uo', 'ui', 'un', 'ue', 'üe', 've', 'ün', 'vn',
  'a', 'o', 'e', 'i', 'u', 'ü', 'v',
];

export function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizePinyin(str) {
  return String(str || '')
    .toLowerCase()
    .split('')
    .map((ch) => TONE_MAP[ch] || ch)
    .join('')
    .replace(/[^a-z0-9]/g, '');
}

export function detectSyllableTone(syllable) {
  if (/[āēīōūǖ]/.test(syllable)) return 1;
  if (/[áéíóúǘ]/.test(syllable)) return 2;
  if (/[ǎěǐǒǔǚ]/.test(syllable)) return 3;
  if (/[àèìòùǜ]/.test(syllable)) return 4;
  return 0;
}

export function splitPinyinSyllables(word) {
  const raw = String(word || '');
  if (!raw) return [];
  const norm = raw
    .toLowerCase()
    .split('')
    .map((ch) => TONE_MAP[ch] || ch)
    .join('');

  const matchAt = (pos) => {
    const rest = norm.slice(pos);
    const candidates = [];
    for (const init of VALID_INITIALS) {
      if (rest.startsWith(init)) {
        const afterInit = rest.slice(init.length);
        for (const fin of VALID_FINALS) {
          if (afterInit.startsWith(fin)) {
            candidates.push(init.length + fin.length);
          }
        }
        if (init === 'r' && pos > 0 && rest.length === 1) {
          candidates.push(1);
        }
      }
    }
    for (const fin of VALID_FINALS) {
      if (rest.startsWith(fin)) {
        candidates.push(fin.length);
      }
    }
    return [...new Set(candidates)].sort((a, b) => b - a);
  };

  const memo = new Map();
  const solve = (pos) => {
    if (pos === norm.length) return [];
    if (memo.has(pos)) return memo.get(pos);

    for (const len of matchAt(pos)) {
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

  return solve(0) || [raw];
}

export function formatTonePinyinHTML(pinyin, enabled = true) {
  const escaped = escapeHTML(pinyin);
  if (!enabled) return escaped;

  return escaped.replace(/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/g, (token) => {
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

export const zhPack = {
  code: 'zh',
  brandMark: '中',
  brandTitle: '中文之路',
  name: { th: 'ภาษาจีนกลาง', native: '中文' },
  speechLang: 'zh-CN',
  voiceRegex: /^zh(-|_)?(CN|Hans|SG|TW|HK)?/i,
  preferredVoiceRegex: /xiaoxiao|yunxi|yunjian|google|natural|online/i,
  script: {
    type: 'hanzi',
    hasReading: true,
    readingLabel: 'พินอิน (Pinyin)',
  },
  features: {
    tones: true,
    toneColors: true,
    pitchContour: true,
    scriptLab: 'radicals',
    typingDrill: 'pinyin',
  },
  compare: {
    mode: 'hanzi-lcs',
    clean: (s) => String(s || '').replace(/[^\u4e00-\u9fff0-9]/g, ''),
  },
  normalizeReading: normalizePinyin,
  formatReadingHTML: formatTonePinyinHTML,
  sampleTestSentence: '你好！欢迎来到中文之路，每天坚持练习，你一定可以流利地说中文！',
};
