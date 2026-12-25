// Universal Content Adapter — normalizes legacy ZH fields (hanzi/pinyin/thaiPhonetic)
// into language-agnostic fields (text/reading/pronunciationHint/meaning/note/learnerTurn)
// so views & engines work identically across ZH, EN, JA, KO without rewriting existing data files.

export function adaptStudyItem(item) {
  if (!item) return null;
  return {
    ...item,
    text: item.text ?? item.hanzi ?? '',
    reading: item.reading ?? item.pinyin ?? '',
    pronunciationHint: item.pronunciationHint ?? item.thaiPhonetic ?? '',
    meaning: item.meaning ?? '',
    note: item.note ?? item.cue ?? '',
  };
}

export function adaptDialogueLine(line) {
  if (!line) return null;
  const role = line.role ?? '';
  return {
    ...line,
    text: line.text ?? line.hanzi ?? '',
    reading: line.reading ?? line.pinyin ?? '',
    pronunciationHint: line.pronunciationHint ?? line.thaiPhonetic ?? '',
    meaning: line.meaning ?? '',
    learnerTurn: typeof line.learnerTurn === 'boolean' ? line.learnerTurn : role.includes('คุณ'),
  };
}

export function adaptLesson(lesson) {
  if (!lesson) return null;
  return {
    ...lesson,
    lang: lesson.lang ?? 'zh',
    vocab: (lesson.vocab || []).map(adaptStudyItem),
    dialogue: (lesson.dialogue || []).map(adaptDialogueLine),
    grammar: (lesson.grammar || []).map((g) => ({
      ...g,
      examples: (g.examples || []).map((ex) => ({
        ...ex,
        text: ex.text ?? ex.hanzi ?? '',
        reading: ex.reading ?? ex.pinyin ?? '',
        meaning: ex.meaning ?? '',
      })),
    })),
    builders: lesson.builders || [],
  };
}
