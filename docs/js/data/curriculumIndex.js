// Unified Curriculum Index across all 4 tracks (20 complete lessons)
// Uses universal contentAdapter so views work cleanly across future languages
import { DAILY_LESSONS } from './curriculumDaily.js';
import { TRAVEL_LESSONS } from './curriculumTravel.js';
import { BUSINESS_LESSONS } from './curriculumBusiness.js';
import { CASUAL_LESSONS } from './curriculumCasual.js';
import { adaptLesson } from '../core/contentAdapter.js';

const ADAPTED_DAILY = DAILY_LESSONS.map(adaptLesson);
const ADAPTED_TRAVEL = TRAVEL_LESSONS.map(adaptLesson);
const ADAPTED_BUSINESS = BUSINESS_LESSONS.map(adaptLesson);
const ADAPTED_CASUAL = CASUAL_LESSONS.map(adaptLesson);

export const TRACKS = [
  {
    id: 'daily',
    name: 'หมวด 1: ชีวิตประจำวัน',
    shortName: 'ชีวิตประจำวัน',
    icon: '🍜',
    badge: 'แนะนำเริ่มที่นี่ก่อน',
    description: 'ทักทาย ตัวเลข สั่งอาหาร ซื้อของ ต่อราคา ถามทาง และกิจวัตรประจำวัน (6 บท)',
    color: '#C83E2B',
    lessons: ADAPTED_DAILY,
  },
  {
    id: 'travel',
    name: 'หมวด 2: การท่องเที่ยวในจีน',
    shortName: 'ท่องเที่ยวในจีน',
    icon: '✈️',
    badge: 'ลุยจีนด้วยตัวเอง',
    description: 'สนามบิน ตม. โรงแรม รถไฟความเร็วสูง ถ่ายรูป หลงทาง และร้านขายยา (5 บท)',
    color: '#1F7A5C',
    lessons: ADAPTED_TRAVEL,
  },
  {
    id: 'business',
    name: 'หมวด 3: การทำงานและค้าขาย',
    shortName: 'ทำงาน & ค้าขาย',
    icon: '💼',
    badge: 'สั่งของ & ติดต่อธุรกิจ',
    description: 'แลก WeChat ถาม MOQ/ราคาส่ง ต่อรองราคา ขนส่งโกดัง และนัดประชุม (5 บท)',
    color: '#2C4A7C',
    lessons: ADAPTED_BUSINESS,
  },
  {
    id: 'casual',
    name: 'หมวด 4: คุยเล่น แชท & ซีรีส์',
    shortName: 'คุยเล่น & ซีรีส์',
    icon: '💬',
    badge: 'ภาษาพูดใช้จริง',
    description: 'ทักเพื่อน แสดงความรู้สึก ศัพท์แชท WeChat/ซีรีส์ และการเชื่อมประโยคยาว (4 บท)',
    color: '#7C3AED',
    lessons: ADAPTED_CASUAL,
  },
];

export const ALL_LESSONS = [
  ...ADAPTED_DAILY,
  ...ADAPTED_TRAVEL,
  ...ADAPTED_BUSINESS,
  ...ADAPTED_CASUAL,
];

export function getOrderedTracks(preferredGoal = null) {
  if (!preferredGoal) return TRACKS;
  const target = TRACKS.find((t) => t.id === preferredGoal);
  if (!target) return TRACKS;
  return [target, ...TRACKS.filter((t) => t.id !== preferredGoal)];
}

export function getLessonById(id) {
  return ALL_LESSONS.find((l) => l.id === id) || null;
}

/**
 * Pick all SRS-worthy dialogue lines: every learner turn (`learnerTurn: true`) + first 2 lines if needed.
 */
function getLessonSrsDialogueEntries(lesson) {
  const picked = new Map();
  lesson.dialogue.forEach((line, idx) => {
    if (line.learnerTurn || idx < 2) {
      picked.set(idx, line);
    }
  });
  return Array.from(picked.entries());
}

/**
 * Flatten all study items (vocab + learner-turn dialogue sentences) for SRS and lookup.
 */
export function getAllStudyItems() {
  const map = new Map();
  for (const lesson of ALL_LESSONS) {
    for (const v of lesson.vocab) {
      map.set(v.id, {
        ...v,
        type: 'vocab',
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        track: lesson.track,
      });
    }
    for (const [idx, line] of getLessonSrsDialogueEntries(lesson)) {
      const sid = `${lesson.id}-s${idx + 1}`;
      map.set(sid, {
        id: sid,
        type: 'sentence',
        text: line.text,
        hanzi: line.hanzi,
        reading: line.reading,
        pinyin: line.pinyin,
        pronunciationHint: line.pronunciationHint,
        thaiPhonetic: line.thaiPhonetic,
        meaning: line.meaning,
        note: `ประโยคจากบท: ${lesson.title}`,
        cue: `ประโยคจากบท: ${lesson.title}`,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        track: lesson.track,
      });
    }
  }
  return map;
}

export const STUDY_ITEM_MAP = getAllStudyItems();

export function getLessonItemIds(lesson) {
  const vocabIds = lesson.vocab.map((v) => v.id);
  const sentIds = getLessonSrsDialogueEntries(lesson).map(([idx]) => `${lesson.id}-s${idx + 1}`);
  return [...vocabIds, ...sentIds];
}
