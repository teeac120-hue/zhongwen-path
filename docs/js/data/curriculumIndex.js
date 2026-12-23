// Unified Curriculum Index across all 4 tracks (20 complete lessons)
import { DAILY_LESSONS } from './curriculumDaily.js';
import { TRAVEL_LESSONS } from './curriculumTravel.js';
import { BUSINESS_LESSONS } from './curriculumBusiness.js';
import { CASUAL_LESSONS } from './curriculumCasual.js';

export const TRACKS = [
  {
    id: 'daily',
    name: 'หมวด 1: ชีวิตประจำวัน',
    badge: 'แนะนำเริ่มที่นี่ก่อน',
    description: 'ทักทาย ตัวเลข สั่งอาหาร ซื้อของ ต่อราคา ถามทาง และกิจวัตรประจำวัน (6 บท)',
    color: '#C83E2B',
    lessons: DAILY_LESSONS,
  },
  {
    id: 'travel',
    name: 'หมวด 2: การท่องเที่ยวในจีน',
    badge: 'ลุยจีนด้วยตัวเอง',
    description: 'สนามบิน ตม. โรงแรม รถไฟความเร็วสูง ถ่ายรูป หลงทาง และร้านขายยา (5 บท)',
    color: '#1F7A5C',
    lessons: TRAVEL_LESSONS,
  },
  {
    id: 'business',
    name: 'หมวด 3: การทำงานและค้าขาย',
    badge: 'สั่งของ & ติดต่อธุรกิจ',
    description: 'แลก WeChat ถาม MOQ/ราคาส่ง ต่อรองราคา ขนส่งโกดัง และนัดประชุม (5 บท)',
    color: '#2C4A7C',
    lessons: BUSINESS_LESSONS,
  },
  {
    id: 'casual',
    name: 'หมวด 4: คุยเล่น แชท & ซีรีส์',
    badge: 'ภาษาพูดใช้จริง',
    description: 'ทักเพื่อน แสดงความรู้สึก ศัพท์แชท WeChat/ซีรีส์ และการเชื่อมประโยคยาว (4 บท)',
    color: '#7C3AED',
    lessons: CASUAL_LESSONS,
  },
];

export const ALL_LESSONS = [
  ...DAILY_LESSONS,
  ...TRAVEL_LESSONS,
  ...BUSINESS_LESSONS,
  ...CASUAL_LESSONS,
];

export function getLessonById(id) {
  return ALL_LESSONS.find((l) => l.id === id) || null;
}

/**
 * Flatten all study items (vocab + key dialogue sentences) for SRS and lookup.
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
    // Add top 2 dialogue sentences per lesson as sentence SRS cards
    lesson.dialogue.slice(0, 3).forEach((line, idx) => {
      const sid = `${lesson.id}-s${idx + 1}`;
      map.set(sid, {
        id: sid,
        type: 'sentence',
        hanzi: line.hanzi,
        pinyin: line.pinyin,
        thaiPhonetic: line.thaiPhonetic,
        meaning: line.meaning,
        cue: `ประโยคจากบท: ${lesson.title}`,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        track: lesson.track,
      });
    });
  }
  return map;
}

export const STUDY_ITEM_MAP = getAllStudyItems();

export function getLessonItemIds(lesson) {
  const vocabIds = lesson.vocab.map((v) => v.id);
  const sentIds = lesson.dialogue.slice(0, 3).map((_, idx) => `${lesson.id}-s${idx + 1}`);
  return [...vocabIds, ...sentIds];
}
