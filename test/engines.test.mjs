import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createCardState,
  reviewCard,
  getDueCards,
  normalizePinyin,
  detectSyllableTone,
  splitPinyinSyllables,
  formatTonePinyinHTML,
  scoreChineseSpeech,
} from '../docs/js/engine/srs.js';

import {
  TRACKS,
  ALL_LESSONS,
  STUDY_ITEM_MAP,
  getLessonItemIds,
} from '../docs/js/data/curriculumIndex.js';

import {
  PINYIN_INITIAL_GROUPS,
  MANDARIN_TONES,
  TONE_PAIRS,
  CONTRAST_DRILLS,
  TONE_QUIZ_BANK,
  SYLLABLE_COMBO_GROUPS,
  TONE_FLOW_PHRASES,
} from '../docs/js/data/pinyinData.js';

import { MINI_STORIES, LIVE_ROLEPLAYS } from '../docs/js/data/immersionData.js';

import { HANZI_RADICALS } from '../docs/js/data/hanziRadicals.js';
import { evaluateToneContour } from '../docs/js/engine/pitchDetector.js';
import { migrateV1ToV2, defaultLanguageState, recordActivity } from '../docs/js/engine/storage.js';
import { adaptLesson } from '../docs/js/core/contentAdapter.js';
import { scoreSpeech } from '../docs/js/core/textCompare.js';
import { registerLanguagePack, getLanguagePack } from '../docs/js/lang/registry.js';
import { escapeHTML } from '../docs/js/lang/zhPack.js';

test('SM-2 SRS scheduling handles Again, Hard, Good, Easy properly', () => {
  const t0 = 1_700_000_000_000;
  let card = createCardState('d1-v1', t0);
  assert.equal(card.repetitions, 0);

  // First Good review -> 1 day
  card = reviewCard(card, 3, t0);
  assert.equal(card.repetitions, 1);
  assert.equal(card.interval, 1);

  // Second Good review -> 6 days
  card = reviewCard(card, 3, t0);
  assert.equal(card.repetitions, 2);
  assert.equal(card.interval, 6);

  // Again resets repetitions and increments lapses
  card = reviewCard(card, 1, t0);
  assert.equal(card.repetitions, 0);
  assert.equal(card.interval, 0);
  assert.equal(card.lapses, 1);

  // Due card ordering
  const cardsMap = {
    later: { ...createCardState('later', t0), dueAt: t0 + 10_000 },
    overdue: { ...createCardState('overdue', t0), dueAt: t0 - 5_000 },
  };
  const due = getDueCards(cardsMap, t0);
  assert.deepEqual(due.map((c) => c.id), ['overdue']);
});

test('Pinyin utilities normalize tones, detect tones, and score Chinese speech', () => {
  assert.equal(normalizePinyin('Nǐ hǎo!'), 'nihao');
  assert.equal(normalizePinyin('lǚyóu'), 'lvyou');
  assert.equal(detectSyllableTone('mā'), 1);
  assert.equal(detectSyllableTone('má'), 2);
  assert.equal(detectSyllableTone('mǎ'), 3);
  assert.equal(detectSyllableTone('mà'), 4);
  assert.equal(detectSyllableTone('ma'), 0);

  const html = formatTonePinyinHTML('zhōngguó', true);
  assert.equal(html, '<span class="tone-1">zhōng</span><span class="tone-2">guó</span>');
  assert.deepEqual(splitPinyinSyllables('Tàiguórén'), ['Tài', 'guó', 'rén']);
  assert.deepEqual(splitPinyinSyllables('xièxie'), ['xiè', 'xie']);
  assert.deepEqual(splitPinyinSyllables('nǎr'), ['nǎr']);
  assert.deepEqual(splitPinyinSyllables('lǚyóu'), ['lǚ', 'yóu']);

  assert.equal(scoreChineseSpeech('你好！我叫小明。', '你好我叫小明'), 100);
  assert.ok(scoreChineseSpeech('我要一碗牛肉面', '我要牛肉面') >= 75);
  assert.equal(scoreChineseSpeech('谢谢', '再见'), 0);
});

test('Curriculum contains 40 valid lessons across 4 tracks with intact builders and unique IDs', () => {
  assert.equal(TRACKS.length, 4);
  assert.equal(ALL_LESSONS.length, 40);

  const trackCounts = new Map();
  const seenLessonIds = new Set();
  const seenOrders = new Set();
  const seenVocabIds = new Set();

  for (const lesson of ALL_LESSONS) {
    assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson id: ${lesson.id}`);
    seenLessonIds.add(lesson.id);

    assert.ok(!seenOrders.has(lesson.order), `Duplicate lesson order: ${lesson.order}`);
    seenOrders.add(lesson.order);
    trackCounts.set(lesson.track, (trackCounts.get(lesson.track) || 0) + 1);

    assert.ok(lesson.vocab.length >= 8, `Lesson ${lesson.id} should have >= 8 vocab items`);
    assert.ok(lesson.dialogue.length >= 5, `Lesson ${lesson.id} should have >= 5 dialogue lines`);
    assert.ok(lesson.grammar.length >= 2, `Lesson ${lesson.id} should have >= 2 grammar points`);
    assert.ok(lesson.builders.length >= 3, `Lesson ${lesson.id} should have >= 3 sentence builders`);

    for (const v of lesson.vocab) {
      assert.ok(!seenVocabIds.has(v.id), `Duplicate vocab id: ${v.id}`);
      seenVocabIds.add(v.id);
      assert.ok(v.hanzi && v.pinyin && v.meaning);
    }

    for (const b of lesson.builders) {
      assert.equal(
        b.tokens.join(''),
        b.answer,
        `Builder mismatch in ${lesson.id}: "${b.tokens.join('')}" !== "${b.answer}"`
      );
    }

    for (const id of getLessonItemIds(lesson)) {
      assert.ok(STUDY_ITEM_MAP.has(id), `Missing study item in map: ${id}`);
    }
  }

  for (const tr of TRACKS) {
    assert.equal(trackCounts.get(tr.id), 10, `Track ${tr.id} should have 10 lessons`);
  }
  for (let o = 1; o <= 40; o++) {
    assert.ok(seenOrders.has(o), `Missing lesson order ${o}`);
  }
});

test('Pinyin reference data and Hanzi radicals are complete and linguistically aligned', () => {
  const allInitials = PINYIN_INITIAL_GROUPS.flatMap((g) => g.items);
  assert.equal(allInitials.length, 23);
  for (const it of allInitials) {
    assert.ok(it.speakWord && it.speakPinyin && it.speakMeaning, `Missing speak fields for ${it.sym}`);
    assert.ok(
      normalizePinyin(it.speakPinyin).startsWith(it.sym),
      `Initial ${it.sym} speakPinyin "${it.speakPinyin}" does not start with "${it.sym}"`
    );
  }
  assert.equal(MANDARIN_TONES.length, 5);
  assert.equal(TONE_PAIRS.length, 20);
  // Every Tone Pair label (e.g. "1+2") matches the detected tones of its 2 syllables
  for (const tp of TONE_PAIRS) {
    const syls = splitPinyinSyllables(tp.pinyin);
    assert.equal(syls.length, 2, `Tone pair ${tp.hanzi} (${tp.pinyin}) should have 2 syllables`);
    const detected = `${detectSyllableTone(syls[0])}+${detectSyllableTone(syls[1])}`;
    assert.equal(detected, tp.pair, `Tone pair mismatch for ${tp.hanzi}: expected ${tp.pair}, got ${detected}`);
  }
  assert.ok(CONTRAST_DRILLS.length >= 8);
  for (const cd of CONTRAST_DRILLS) {
    assert.ok(cd.a.speakWord && cd.b.speakWord);
    assert.ok(cd.tip.includes(cd.a.speakWord) && cd.tip.includes(cd.b.speakWord), `Tip mismatch in ${cd.id}`);
  }
  assert.equal(HANZI_RADICALS.length, 20);

  // Stage 0 Bootcamp data integrity
  assert.equal(TONE_QUIZ_BANK.length, 16);
  for (const item of TONE_QUIZ_BANK) {
    assert.equal(detectSyllableTone(item.pinyin), item.tone, `Tone bank mismatch for ${item.hanzi}`);
  }
  assert.equal(SYLLABLE_COMBO_GROUPS.length, 8);
  for (const grp of SYLLABLE_COMBO_GROUPS) {
    assert.equal(grp.tones.length, 4);
    assert.deepEqual(grp.tones.map((t) => t.tone), [1, 2, 3, 4]);
    for (const t of grp.tones) {
      assert.equal(detectSyllableTone(t.pinyin), t.tone, `Combo tone mismatch for ${t.hanzi}`);
    }
  }
  assert.ok(TONE_FLOW_PHRASES.length >= 10);
});

test('Immersion module contains 8 graded Mini-Stories and 6 multi-turn Live Roleplays', () => {
  assert.equal(MINI_STORIES.length, 8);
  const seenStoryIds = new Set();
  for (const story of MINI_STORIES) {
    assert.ok(!seenStoryIds.has(story.id), `Duplicate story id: ${story.id}`);
    seenStoryIds.add(story.id);
    assert.ok(story.sentences.length >= 6, `Story ${story.id} should have >= 6 sentences`);
    for (const s of story.sentences) {
      assert.ok(s.text && s.reading && s.meaning, `Incomplete sentence in ${story.id}`);
    }
    assert.equal(story.questions.length, 3, `Story ${story.id} should have 3 questions`);
    for (const q of story.questions) {
      assert.ok(q.q && q.choices.length >= 3);
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, `Invalid answer index in ${story.id}`);
    }
  }

  assert.equal(LIVE_ROLEPLAYS.length, 6);
  const seenRpIds = new Set();
  for (const rp of LIVE_ROLEPLAYS) {
    assert.ok(!seenRpIds.has(rp.id), `Duplicate roleplay id: ${rp.id}`);
    seenRpIds.add(rp.id);
    assert.ok(rp.turns.length >= 3, `Roleplay ${rp.id} should have >= 3 turns`);
    for (const t of rp.turns) {
      assert.ok(t.partnerText && t.partnerPinyin && t.partnerMeaning && t.mission);
      assert.ok(t.keywords.length >= 2, `Roleplay ${rp.id} turn needs >= 2 keywords`);
      assert.ok(t.samples.length >= 1, `Roleplay ${rp.id} turn needs >= 1 sample answer`);
    }
  }
});

test('Pitch contour evaluator recognizes all 4 Mandarin tone shapes accurately', () => {
  // Tone 1: flat ~240 Hz
  const t1 = evaluateToneContour([240, 242, 239, 241, 240, 238, 241, 240], 1);
  assert.equal(t1.ok, true);
  assert.ok(t1.svgPath.startsWith('M '));

  // Tone 2: rising 180 -> 260 Hz
  const t2 = evaluateToneContour([180, 185, 195, 210, 225, 240, 255, 265], 2);
  assert.equal(t2.ok, true);

  // Tone 3: dipping 210 -> 150 -> 195 Hz
  const t3 = evaluateToneContour([210, 190, 165, 150, 155, 175, 190, 200], 3);
  assert.equal(t3.ok, true);

  // Tone 4: falling 270 -> 160 Hz
  const t4 = evaluateToneContour([270, 255, 235, 215, 195, 180, 168, 158], 4);
  assert.equal(t4.ok, true);

  // Mismatch: rising spoken when Tone 4 expected -> fails with helpful feedback
  const wrong = evaluateToneContour([180, 190, 210, 230, 250, 270], 4);
  assert.equal(wrong.ok, false);

  // Tighter Tone 3 check: sharp Tone 4 fall should NOT pass Tone 3
  const fallAsT3 = evaluateToneContour([270, 255, 240, 225, 200, 180, 165, 155], 3);
  assert.equal(fallAsT3.ok, false);
});

test('Multi-Language foundation: Storage v1->v2 migration, Streak Freeze, Content Adapter, and pluggable language pack', () => {
  // v1 -> v2 migration preserves completed lessons & SRS cards
  const v1Sample = {
    version: 1,
    settings: { showPinyin: false },
    progress: { completedLessons: ['daily-1'], stage0Steps: ['tones'], streakDays: 5 },
    srsCards: { 'd1-v1': { id: 'd1-v1', interval: 6, repetitions: 2, easeFactor: 2.5, dueAt: 100 } },
  };
  const v2 = migrateV1ToV2(v1Sample);
  assert.equal(v2.version, 2);
  assert.equal(v2.activeLang, 'zh');
  assert.equal(v2.languages.zh.settings.showPinyin, false);
  assert.deepEqual(v2.languages.zh.progress.completedLessons, ['daily-1']);
  assert.equal(v2.languages.zh.srsCards['d1-v1'].interval, 6);

  // Streak Freeze protects 1 missed day per 7 days
  const st = defaultLanguageState();
  st.progress.streakDays = 4;
  st.progress.lastStudyDate = '2026-12-20';
  recordActivity(st, 'reviews', 1, { countsForStreak: true, now: new Date('2026-12-22T10:00:00') });
  assert.equal(st.progress.streakDays, 5);
  assert.equal(st.progress.lastFreezeUsedDate, '2026-12-22');

  // Content Adapter produces universal text/reading/pronunciationHint/learnerTurn fields
  const adapted = adaptLesson(ALL_LESSONS[0]);
  assert.ok(adapted.vocab[0].text && adapted.vocab[0].reading);
  assert.equal(typeof adapted.dialogue[0].learnerTurn, 'boolean');

  // Pluggable English language pack test
  registerLanguagePack({
    code: 'en-test',
    speechLang: 'en-US',
    compare: { mode: 'word-lcs', clean: (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim() },
  });
  assert.equal(getLanguagePack('en-test').speechLang, 'en-US');
  assert.equal(scoreSpeech('Hello world!', 'hello world', 'en-test'), 100);

  // XSS escape check
  assert.equal(escapeHTML('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
});
