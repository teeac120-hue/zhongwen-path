// Language-Agnostic Speech Similarity Comparator
import { getLanguagePack } from '../lang/registry.js';

/**
 * Compute character or word-level LCS similarity (0..100) between expected and spoken transcripts
 * using the active language pack's normalization rules.
 */
export function scoreSpeech(expected, spoken, langCode = 'zh') {
  const pack = getLanguagePack(langCode);
  const cleanFn =
    pack?.compare?.clean ||
    ((s) =>
      String(s || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim());

  const a = cleanFn(expected);
  const b = cleanFn(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const isWordMode = pack?.compare?.mode === 'word-lcs';
  const seqA = isWordMode ? a.split(' ') : Array.from(a);
  const seqB = isWordMode ? b.split(' ') : Array.from(b);

  const m = seqA.length;
  const n = seqB.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (seqA[i - 1] === seqB[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const lcs = dp[m][n];
  return Math.round((2 * lcs * 100) / (m + n));
}
