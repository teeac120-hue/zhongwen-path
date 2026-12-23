// Curriculum Track Browser & 5-Step Active Lesson Player
import { TRACKS, ALL_LESSONS, getLessonById, getLessonItemIds } from '../data/curriculumIndex.js';
import { formatTonePinyinHTML, scoreChineseSpeech } from '../engine/srs.js';
import { speechEngine } from '../engine/speech.js';
import { playFeedbackChime } from '../engine/toneAudio.js';
import { enrollLessonItemsInSRS, recordActivity, saveState } from '../engine/storage.js';

let selectedTrackId = 'all';
let activeLessonId = null;
let lessonTab = 'vocab'; // 'vocab' | 'dialogue' | 'grammar' | 'practice' | 'speak'
let builderStates = {};
let hideTranslationInDialogue = false;
let isPlayingDialogue = false;
let speakingLineIdx = -1;
let recordingLineIdx = -1;
let listeningLineIdx = -1;
let roleplayMode = false;
let recordedAudioUrls = {}; // { [lineIdx]: blobUrl }
let recognitionResult = {}; // { [lineIdx]: { spoken, score } }
let fallbackQuiz = null; // { lessonId, questions, index, score, answered, finished }

function getLessonCheck(app, lessonId) {
  if (!app.state.progress.lessonChecks) app.state.progress.lessonChecks = {};
  if (!app.state.progress.lessonChecks[lessonId]) {
    app.state.progress.lessonChecks[lessonId] = {
      buildersPassed: [],
      spokenLines: [],
      fallbackQuizPassed: false,
    };
  }
  return app.state.progress.lessonChecks[lessonId];
}

function isLessonUnlocked(app, lesson) {
  if (app.state.settings.freeExplore) return true;
  if (lesson.order === 1) return true;
  const prev = ALL_LESSONS.find((l) => l.order === lesson.order - 1);
  if (!prev) return true;
  return (app.state.progress.completedLessons || []).includes(prev.id);
}

function isLessonReadyToComplete(app, lesson) {
  if (app.state.settings.freeExplore) return true;
  const chk = getLessonCheck(app, lesson.id);
  const buildersOk = chk.buildersPassed.length >= lesson.builders.length;
  const speakingOk = chk.spokenLines.length >= 2 || chk.fallbackQuizPassed;
  return buildersOk && speakingOk;
}

export function setActiveLesson(lessonId, tab = 'vocab') {
  activeLessonId = lessonId;
  lessonTab = tab;
  builderStates = {};
  recordedAudioUrls = {};
  recognitionResult = {};
  fallbackQuiz = null;
  speakingLineIdx = -1;
  listeningLineIdx = -1;
  isPlayingDialogue = false;
  speechEngine.cancelSequence();
  speechEngine.stopRecognition();
}

function goLessonTab(tab, app) {
  speechEngine.cancelSequence();
  speechEngine.stopRecognition();
  isPlayingDialogue = false;
  speakingLineIdx = -1;
  listeningLineIdx = -1;
  lessonTab = tab;
  renderCurriculumView(document.getElementById('app-content'), app);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function renderCurriculumView(container, app) {
  if (activeLessonId) {
    const lesson = getLessonById(activeLessonId);
    if (lesson) {
      renderLessonPlayer(container, app, lesson);
      return;
    }
  }
  renderTrackBrowser(container, app);
}

function renderTrackBrowser(container, app) {
  const completed = app.state.progress.completedLessons || [];
  const stage0Done = (app.state.progress.stage0Steps || []).length;
  const filteredTracks = selectedTrackId === 'all' ? TRACKS : TRACKS.filter((t) => t.id === selectedTrackId);

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
        <div>
          <h1>💬 บทเรียนสื่อสาร 4 หมวด (20 บท · ผ่านทีละด่าน)</h1>
          <p>ทุกบทต้องผ่านแบบฝึกเรียงประโยค + ฝึกพูดออกเสียงจริง ถึงจะปลดล็อกบทถัดไป เพื่อให้สื่อสารได้จริงทุกขั้นตอน</p>
        </div>
        <label class="pill" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:6px 12px;">
          <input type="checkbox" id="toggle-free-explore-cur" ${app.state.settings.freeExplore ? 'checked' : ''} style="accent-color:var(--primary);" />
          <span>เปิดดูทุกบทอิสระ</span>
        </label>
      </div>
    </div>

    ${
      stage0Done < 5
        ? `
      <div class="card-soft" style="margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>🎵 ด่าน 0 (พินอิน & วรรณยุกต์): ผ่านแล้ว ${stage0Done}/5 ขั้น</strong>
          <div style="font-size:13.5px; color:var(--ink-muted);">ถ้าเริ่มจากศูนย์ แนะนำฝึกผ่านด่าน 0 ให้ครบก่อน จะช่วยให้พูดบทที่ 1–20 ได้ชัดเหมือนเจ้าของภาษาครับ</div>
        </div>
        <button class="btn btn-soft btn-sm" id="go-stage0-from-cur">ไปฝึกด่าน 0 ต่อ →</button>
      </div>
    `
        : ''
    }

    <div class="tabs">
      <button class="tab-btn ${selectedTrackId === 'all' ? 'active' : ''}" data-track="all">ทั้งหมด (20 บท)</button>
      ${TRACKS.map((t) => `
        <button class="tab-btn ${selectedTrackId === t.id ? 'active' : ''}" data-track="${t.id}">${t.name.replace(/^หมวด \d: /, '')} (${t.lessons.length})</button>
      `).join('')}
    </div>

    ${filteredTracks.map((track) => `
      <div style="margin-bottom:28px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <h2 style="margin:0; font-size:19px;">${track.name}</h2>
          <span class="pill" style="background:${track.color}18; color:${track.color};">${track.badge}</span>
        </div>
        <p style="margin:0 0 14px; font-size:14px; color:var(--ink-muted);">${track.description}</p>
        <div class="grid-2">
          ${track.lessons.map((lesson) => {
            const isDone = completed.includes(lesson.id);
            const unlocked = isLessonUnlocked(app, lesson);
            return `
              <div class="lesson-card ${isDone ? 'completed' : ''}" ${unlocked ? `data-open-lesson="${lesson.id}"` : 'data-locked-lesson="1"'} style="${!unlocked ? 'opacity:0.6; cursor:not-allowed;' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="pill">${lesson.level}</span>
                  ${
                    isDone
                      ? '<span class="pill pill-jade">✓ ผ่านด่านแล้ว</span>'
                      : unlocked
                      ? `<span class="pill pill-primary">▶ เปิดเรียนได้ · บทที่ ${lesson.order}</span>`
                      : `<span class="pill">🔒 ผ่านบทที่ ${lesson.order - 1} ก่อน</span>`
                  }
                </div>
                <div style="font-size:16.5px; font-weight:700;">${lesson.order}. ${lesson.title}</div>
                <div style="font-size:13.5px; color:var(--ink-muted);">${lesson.subtitle}</div>
                <div style="display:flex; gap:10px; font-size:12px; color:var(--ink-muted); margin-top:auto; padding-top:6px;">
                  <span>📝 ${lesson.vocab.length} คำศัพท์</span>
                  <span>💬 ${lesson.dialogue.length} บทพูด</span>
                  <span>🧩 ${lesson.builders.length} แบบฝึกประโยค</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('')}
  `;

  container.querySelector('#toggle-free-explore-cur')?.addEventListener('change', (e) => {
    app.state.settings.freeExplore = e.target.checked;
    saveState(app.state);
    renderCurriculumView(container, app);
  });

  container.querySelector('#go-stage0-from-cur')?.addEventListener('click', () => app.navigate('pinyin'));

  container.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTrackId = btn.dataset.track;
      renderCurriculumView(container, app);
    });
  });

  container.querySelectorAll('[data-open-lesson]').forEach((card) => {
    card.addEventListener('click', () => {
      setActiveLesson(card.dataset.openLesson, 'vocab');
      renderCurriculumView(container, app);
      window.scrollTo(0, 0);
    });
  });

  container.querySelectorAll('[data-locked-lesson]').forEach((card) => {
    card.addEventListener('click', () => {
      app.toast('ผ่านแบบทดสอบของบทก่อนหน้าเพื่อปลดล็อก หรือเปิดสวิตช์ "เปิดดูทุกบทอิสระ" ด้านบนครับ');
    });
  });
}

function renderLessonPlayer(container, app, lesson) {
  const isDone = (app.state.progress.completedLessons || []).includes(lesson.id);
  const chk = getLessonCheck(app, lesson.id);
  const buildersCount = chk.buildersPassed.length;
  const buildersTotal = lesson.builders.length;
  const spokenCount = chk.spokenLines.length;
  const buildersOk = buildersCount >= buildersTotal;
  const speakingOk = spokenCount >= 2 || chk.fallbackQuizPassed;
  const ready = isDone || isLessonReadyToComplete(app, lesson);

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
      <button class="btn btn-outline btn-sm" id="back-to-tracks">← กลับหน้ารวมบทเรียน</button>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        ${isDone ? '<span class="pill pill-jade">✓ ผ่านบทเรียนนี้แล้ว</span>' : ''}
        <button class="btn btn-jade btn-sm" id="complete-lesson-btn" ${!ready ? 'disabled title="ผ่านแบบฝึกเรียงประโยคครบและฝึกพูดอย่างน้อย 2 ประโยคก่อนครับ"' : ''}>
          ${
            isDone
              ? '↻ เพิ่มคำศัพท์ลง SRS อีกครั้ง'
              : ready
              ? '✓ บันทึกผ่านบทเรียน & ปลดล็อกบทถัดไป'
              : '🔒 ทำด่านฝึกด้านล่างให้ครบก่อนจบบท'
          }
        </button>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px;">
      <span class="pill pill-primary">บทที่ ${lesson.order} · ${lesson.level}</span>
      <h1 style="margin:8px 0 4px; font-size:23px;">${lesson.title}</h1>
      <p style="margin:0 0 12px; color:var(--ink-muted); font-size:14.5px;">${lesson.subtitle}</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; padding-top:10px; border-top:1px dashed var(--border);">
        <button class="pill ${buildersOk ? 'pill-jade' : 'pill-amber'}" data-jump-tab="practice" style="border:none; cursor:pointer;">
          ${buildersOk ? '✓' : '○'} ด่านที่ 1: เรียงประโยคผ่าน (${buildersCount}/${buildersTotal})
        </button>
        <button class="pill ${speakingOk ? 'pill-jade' : 'pill-amber'}" data-jump-tab="speak" style="border:none; cursor:pointer;">
          ${speakingOk ? '✓' : '○'} ด่านที่ 2: ฝึกพูดออกเสียง (${chk.fallbackQuizPassed ? 'ผ่านควิซฟังแล้ว' : `${Math.min(2, spokenCount)}/2 ประโยค`})
        </button>
      </div>
    </div>

    <div class="tabs" style="gap:6px;">
      <button class="tab-btn ${lessonTab === 'vocab' ? 'active' : ''}" data-ltab="vocab" style="padding:7px 12px; font-size:13.5px;">1. คำศัพท์ (${lesson.vocab.length})</button>
      <button class="tab-btn ${lessonTab === 'dialogue' ? 'active' : ''}" data-ltab="dialogue" style="padding:7px 12px; font-size:13.5px;">2. บทสนทนาจริง</button>
      <button class="tab-btn ${lessonTab === 'grammar' ? 'active' : ''}" data-ltab="grammar" style="padding:7px 12px; font-size:13.5px;">3. ไวยากรณ์</button>
      <button class="tab-btn ${lessonTab === 'practice' ? 'active' : ''}" data-ltab="practice" style="padding:7px 12px; font-size:13.5px;">${buildersOk ? '✓ ' : ''}4. เรียงประโยค (${buildersCount}/${buildersTotal})</button>
      <button class="tab-btn ${lessonTab === 'speak' ? 'active' : ''}" data-ltab="speak" style="padding:7px 12px; font-size:13.5px;">${speakingOk ? '✓ ' : ''}5. ฝึกพูด Shadowing</button>
    </div>

    <div id="lesson-step-body"></div>
  `;

  container.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => goLessonTab(btn.dataset.jumpTab, app));
  });

  container.querySelector('#back-to-tracks').addEventListener('click', () => {
    speechEngine.cancelSequence();
    activeLessonId = null;
    renderCurriculumView(container, app);
  });

  container.querySelector('#complete-lesson-btn').addEventListener('click', () => {
    const itemIds = getLessonItemIds(lesson);
    const added = enrollLessonItemsInSRS(app.state, itemIds);
    if (!app.state.progress.completedLessons.includes(lesson.id)) {
      app.state.progress.completedLessons.push(lesson.id);
      recordActivity(app.state, 'lessons', 1);
    } else {
      saveState(app.state);
    }
    app.updateSrsBadge();
    app.toast(`บันทึกจบบทที่ ${lesson.order} แล้ว! เพิ่ม ${added} การ์ดใหม่เข้าคิวทบทวน SRS`);
    renderCurriculumView(container, app);
  });

  container.querySelectorAll('[data-ltab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speechEngine.cancelSequence();
      isPlayingDialogue = false;
      lessonTab = btn.dataset.ltab;
      renderLessonPlayer(container, app, lesson);
    });
  });

  const body = container.querySelector('#lesson-step-body');
  if (lessonTab === 'vocab') renderVocabStep(body, app, lesson);
  else if (lessonTab === 'dialogue') renderDialogueStep(body, app, lesson);
  else if (lessonTab === 'grammar') renderGrammarStep(body, app, lesson);
  else if (lessonTab === 'practice') renderPracticeStep(body, app, lesson);
  else if (lessonTab === 'speak') renderSpeakingStep(body, app, lesson);
}

function renderPinyinAndThai(app, pinyin, thaiPhonetic) {
  const { showPinyin, showThaiPhonetic, toneColors } = app.state.settings;
  return `
    ${showPinyin ? `<div class="pinyin-line">${formatTonePinyinHTML(pinyin, toneColors)}</div>` : ''}
    ${showThaiPhonetic && thaiPhonetic ? `<div class="thai-phonetic">เทียบเสียง: ${thaiPhonetic}</div>` : ''}
  `;
}

function renderVocabStep(body, app, lesson) {
  body.innerHTML = `
    <div class="grid-2">
      ${lesson.vocab.map((v) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <div class="hanzi-md">${v.hanzi}</div>
              ${renderPinyinAndThai(app, v.pinyin, v.thaiPhonetic)}
            </div>
            <button class="speak-btn" data-speak="${v.hanzi}">🔊 ฟัง</button>
          </div>
          <div class="meaning-line"><strong>${v.meaning}</strong></div>
          <div class="cue-line">💡 ${v.cue}</div>
        </div>
      `).join('')}
    </div>
    <div style="margin-top:20px; display:flex; justify-content:flex-end;">
      <button class="btn btn-primary" id="next-to-dialogue">ต่อไป: ฟังบทสนทนาจริง →</button>
    </div>
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.speak));
  });
  body.querySelector('#next-to-dialogue').addEventListener('click', () => goLessonTab('dialogue', app));
}

function renderDialogueStep(body, app, lesson) {
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="play-all-dialogue">
          ${isPlayingDialogue ? '⏹ หยุดเล่นอัตโนมัติ' : '▶ ฟังทั้งบทสนทนารวดเดียว'}
        </button>
        <button class="btn btn-outline btn-sm" id="toggle-hide-meaning">
          ${hideTranslationInDialogue ? '👁️ แสดงคำแปลไทย' : '🙈 ซ่อนคำแปลเพื่อฝึกฟัง'}
        </button>
      </div>
      <span style="font-size:13px; color:var(--ink-muted);">เคล็ดลับ: กดฟังซ้ำ 2–3 รอบ แล้วลองปิดคำแปลและพินอินเพื่อทดสอบหู!</span>
    </div>

    ${lesson.dialogue.map((line, idx) => `
      <div class="dialogue-row ${line.speaker === 'B' ? 'speaker-b' : 'speaker-a'} ${speakingLineIdx === idx ? 'speaking-now' : ''}" data-line-idx="${idx}">
        <span class="speaker-tag">${line.role}</span>
        <div style="flex:1;">
          <div class="hanzi-md" style="font-size:20px;">${line.hanzi}</div>
          ${renderPinyinAndThai(app, line.pinyin, line.thaiPhonetic)}
          ${!hideTranslationInDialogue ? `<div class="meaning-line" style="color:var(--ink-muted);">${line.meaning}</div>` : ''}
        </div>
        <button class="speak-btn" data-speak-line="${idx}">🔊 ฟัง</button>
      </div>
    `).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between;">
      <button class="btn btn-outline" id="prev-to-vocab">← กลับไปคำศัพท์</button>
      <button class="btn btn-primary" id="next-to-grammar">ต่อไป: สรุปไวยากรณ์ →</button>
    </div>
  `;

  body.querySelectorAll('[data-speak-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.speakLine);
      app.speak(lesson.dialogue[idx].hanzi);
    });
  });

  body.querySelector('#toggle-hide-meaning').addEventListener('click', () => {
    hideTranslationInDialogue = !hideTranslationInDialogue;
    renderDialogueStep(body, app, lesson);
  });

  body.querySelector('#play-all-dialogue').addEventListener('click', () => {
    if (isPlayingDialogue) {
      speechEngine.cancelSequence();
      isPlayingDialogue = false;
      speakingLineIdx = -1;
      renderDialogueStep(body, app, lesson);
      return;
    }
    isPlayingDialogue = true;
    speakingLineIdx = 0;
    renderDialogueStep(body, app, lesson);

    const lines = lesson.dialogue.map((d) => d.hanzi);
    speechEngine.speakSequence(
      lines,
      { rate: app.state.settings.speechRate, voiceURI: app.state.settings.voiceURI },
      (idx) => {
        speakingLineIdx = idx;
        body.querySelectorAll('.dialogue-row').forEach((row) => {
          row.classList.toggle('speaking-now', Number(row.dataset.lineIdx) === idx);
        });
      },
      () => {
        isPlayingDialogue = false;
        speakingLineIdx = -1;
        renderDialogueStep(body, app, lesson);
      }
    );
  });

  body.querySelector('#prev-to-vocab').addEventListener('click', () => goLessonTab('vocab', app));
  body.querySelector('#next-to-grammar').addEventListener('click', () => goLessonTab('grammar', app));
}

function renderGrammarStep(body, app, lesson) {
  body.innerHTML = `
    ${lesson.grammar.map((g, idx) => `
      <div class="card" style="margin-bottom:16px;">
        <span class="pill pill-indigo">โครงสร้างที่ ${idx + 1}</span>
        <h3 style="margin:8px 0 6px; font-size:18px; color:var(--primary);">${g.pattern}</h3>
        <p style="margin:0 0 14px; font-size:14.5px;">${g.explanation}</p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${g.examples.map((ex) => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 14px; background:var(--surface-soft); border-radius:10px;">
              <div>
                <div style="font-size:18px; font-weight:700;">${ex.hanzi}</div>
                ${app.state.settings.showPinyin ? `<div style="font-size:14px;">${formatTonePinyinHTML(ex.pinyin, app.state.settings.toneColors)}</div>` : ''}
                <div style="font-size:13.5px; color:var(--ink-muted);">${ex.meaning}</div>
              </div>
              <button class="speak-btn" data-speak="${ex.hanzi}">🔊 ฟัง</button>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between;">
      <button class="btn btn-outline" id="prev-to-dialogue">← กลับไปบทสนทนา</button>
      <button class="btn btn-primary" id="next-to-practice">ต่อไป: ฝึกประกอบประโยค →</button>
    </div>
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.speak));
  });
  body.querySelector('#prev-to-dialogue').addEventListener('click', () => goLessonTab('dialogue', app));
  body.querySelector('#next-to-practice').addEventListener('click', () => goLessonTab('practice', app));
}

function shuffleGuaranteed(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Guarantee shuffled order differs from original when length > 1
  if (arr.length > 1 && arr.every((x, i) => x.origIdx === i)) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

function renderPracticeStep(body, app, lesson) {
  // Initialize shuffled token states once per lesson
  lesson.builders.forEach((b, idx) => {
    if (!builderStates[idx]) {
      const indexed = b.tokens.map((text, i) => ({ text, origIdx: i }));
      const shuffled = shuffleGuaranteed(indexed);
      builderStates[idx] = { shuffled, picked: [], status: null, showHint: false };
    }
  });

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px;">
      <strong>🧩 ฝึกเรียงคำให้เป็นประโยคจีนที่ถูกต้อง (Active Recall)</strong>
      <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">กดเลือกก้อนคำด้านล่างให้เรียงตามลำดับไวยากรณ์จีนตามความหมายภาษาไทยที่กำหนด</p>
    </div>

    ${lesson.builders.map((b, idx) => {
      const st = builderStates[idx];
      const pickedSet = new Set(st.picked);
      return `
        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="pill">ข้อที่ ${idx + 1}</span>
            <button class="speak-btn" data-speak="${b.answer}">🔊 ฟังคำใบ้เสียง</button>
          </div>
          <div style="font-size:16.5px; font-weight:700; margin-top:8px;">"${b.meaning}"</div>

          <div class="token-tray" data-tray="${idx}">
            ${
              st.picked.length === 0
                ? '<span style="color:var(--ink-muted); font-size:13.5px; align-self:center;">กดเลือกคำด้านล่างเพื่อนำมาเรียงตรงนี้...</span>'
                : st.picked.map((sIdx) => `<button class="token-chip selected" data-unpick="${idx}:${sIdx}">${st.shuffled[sIdx].text}</button>`).join('')
            }
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            ${st.shuffled.map((tok, sIdx) => `
              <button class="token-chip" data-pick="${idx}:${sIdx}" ${pickedSet.has(sIdx) ? 'disabled' : ''}>${tok.text}</button>
            `).join('')}
          </div>

          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" data-check-builder="${idx}" ${st.picked.length === 0 ? 'disabled' : ''}>ตรวจคำตอบ</button>
            <button class="btn btn-outline btn-sm" data-reset-builder="${idx}">ล้างคำตอบ</button>
            ${st.status === 'err' && !st.showHint ? `<button class="btn btn-soft btn-sm" data-hint-builder="${idx}">💡 ดูเฉลย</button>` : ''}
          </div>

          ${
            st.status === 'ok'
              ? `<div class="feedback-ok" style="margin-top:10px;">✓ ถูกต้องยอดเยี่ยม! "${b.answer}"</div>`
              : st.status === 'err'
              ? `<div class="feedback-err" style="margin-top:10px;">✗ ยังไม่ตรงลำดับครับ ลองกดที่คำสีแดงเพื่อเอาออกแล้วจัดลำดับใหม่ดูนะครับ${st.showHint ? ` — เฉลย: <strong>${b.answer}</strong>` : ''}</div>`
              : ''
          }
        </div>
      `;
    }).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between;">
      <button class="btn btn-outline" id="prev-to-grammar">← กลับไปไวยากรณ์</button>
      <button class="btn btn-primary" id="next-to-speak">ต่อไป: ฝึกพูด Shadowing & Roleplay →</button>
    </div>
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.speak));
  });

  body.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [bIdx, sIdx] = btn.dataset.pick.split(':').map(Number);
      builderStates[bIdx].picked.push(sIdx);
      builderStates[bIdx].status = null;
      renderPracticeStep(body, app, lesson);
    });
  });

  body.querySelectorAll('[data-unpick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [bIdx, sIdx] = btn.dataset.unpick.split(':').map(Number);
      builderStates[bIdx].picked = builderStates[bIdx].picked.filter((x) => x !== sIdx);
      builderStates[bIdx].status = null;
      renderPracticeStep(body, app, lesson);
    });
  });

  body.querySelectorAll('[data-reset-builder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bIdx = Number(btn.dataset.resetBuilder);
      builderStates[bIdx].picked = [];
      builderStates[bIdx].status = null;
      renderPracticeStep(body, app, lesson);
    });
  });

  body.querySelectorAll('[data-hint-builder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bIdx = Number(btn.dataset.hintBuilder);
      builderStates[bIdx].showHint = true;
      renderPracticeStep(body, app, lesson);
    });
  });

  body.querySelectorAll('[data-check-builder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bIdx = Number(btn.dataset.checkBuilder);
      const st = builderStates[bIdx];
      const built = st.picked.map((sIdx) => st.shuffled[sIdx].text).join('');
      const isRight = built === lesson.builders[bIdx].answer;
      st.status = isRight ? 'ok' : 'err';
      playFeedbackChime(isRight);
      if (isRight) {
        app.speak(lesson.builders[bIdx].answer);
        const chk = getLessonCheck(app, lesson.id);
        if (!chk.buildersPassed.includes(bIdx)) {
          chk.buildersPassed.push(bIdx);
          saveState(app.state);
        }
        renderCurriculumView(document.getElementById('app-content'), app);
        return;
      }
      renderPracticeStep(body, app, lesson);
    });
  });

  body.querySelector('#prev-to-grammar').addEventListener('click', () => goLessonTab('grammar', app));
  body.querySelector('#next-to-speak').addEventListener('click', () => goLessonTab('speak', app));
}

function renderSpeakingStep(body, app, lesson) {
  const canRecognize = speechEngine.supportsRecognition();
  const nextLesson = ALL_LESSONS.find((l) => l.order === lesson.order + 1) || null;
  const isDone = (app.state.progress.completedLessons || []).includes(lesson.id);
  const chk = getLessonCheck(app, lesson.id);
  const ready = isDone || isLessonReadyToComplete(app, lesson);

  if (fallbackQuiz && fallbackQuiz.lessonId === lesson.id) {
    renderLessonFallbackQuiz(body, app, lesson);
    return;
  }

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div style="flex:1; min-width:260px;">
        <strong>🎙️ ห้องฝึกพูด Shadowing & Roleplay (ด่านผ่านบท: พูดอย่างน้อย 2 ประโยค)</strong>
        <p style="margin:5px 0 0; font-size:14px; color:var(--ink-muted);">
          1) กด <strong>🔊 ฟังต้นฉบับ</strong> → 2) กด <strong>🔴 อัดเสียงตัวเอง</strong> หรือ <strong>🎤 ตรวจเสียงพูด</strong> ให้ครบอย่างน้อย <strong>2 ประโยค</strong> (ตอนนี้ ${chk.spokenLines.length}/2)
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn ${roleplayMode ? 'btn-primary' : 'btn-outline'} btn-sm" id="toggle-roleplay">
          ${roleplayMode ? '🎭 ปิดโหมดสวมบทบาท' : '🎭 โหมดสวมบทบาท (ซ่อนฝั่งคุณ)'}
        </button>
        <button class="btn btn-outline btn-sm" id="start-fallback-quiz">🎧 ไม่มีไมค์? ทำควิซฟัง 3 ข้อแทน</button>
      </div>
    </div>

    ${lesson.dialogue.map((line, idx) => {
      const isRec = recordingLineIdx === idx;
      const isListening = listeningLineIdx === idx;
      const recUrl = recordedAudioUrls[idx];
      const evalRes = recognitionResult[idx];
      const isUserRole = line.role.includes('คุณ');
      const blurClass = roleplayMode && isUserRole ? 'roleplay-hidden' : '';
      return `
        <div class="card" style="margin-bottom:14px; ${isUserRole ? 'border-left:4px solid var(--primary);' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pill ${isUserRole ? 'pill-primary' : 'pill-indigo'}">
              ${isUserRole ? '🎯 ตาคุณพูด · ' : ''}${line.role} (ประโยคที่ ${idx + 1})
            </span>
            <button class="speak-btn" data-speak-s="${idx}">🔊 ฟังต้นฉบับ</button>
          </div>
          <div class="${blurClass}" title="${blurClass ? 'ชี้เมาส์หรือแตะเพื่อแอบดูเฉลย' : ''}">
            <div class="hanzi-md" style="margin-top:8px; font-size:21px;">${line.hanzi}</div>
            ${renderPinyinAndThai(app, line.pinyin, line.thaiPhonetic)}
          </div>
          <div style="font-size:14.5px; color:var(--ink); font-weight:${isUserRole && roleplayMode ? '700' : '400'}; margin-top:4px;">
            ${line.meaning} ${blurClass ? '<span style="font-size:12px; color:var(--ink-muted); font-weight:400;">(ชี้ที่ข้อความเบลอเพื่อแอบดูคำจีน)</span>' : ''}
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
            <button class="btn ${isRec ? 'btn-primary pulse-recording' : 'btn-outline'} btn-sm" data-record-line="${idx}">
              ${isRec ? '⏹ หยุดอัดเสียง' : '🔴 อัดเสียงตัวเอง (Shadowing)'}
            </button>
            ${
              canRecognize
                ? `<button class="btn ${isListening ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" data-eval-line="${idx}">
                    ${isListening ? '🎧 กำลังฟัง... พูดจีนเลย! (กดหยุด)' : '🎤 ฝึกพูดให้ระบบตรวจ (zh-CN)'}
                  </button>`
                : ''
            }
          </div>

          ${
            recUrl
              ? `
            <div class="speech-box" style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <span style="font-size:13px; font-weight:600;">เสียงที่คุณอัดไว้:</span>
              <audio controls src="${recUrl}" style="height:34px;"></audio>
            </div>
          `
              : ''
          }

          ${
            evalRes
              ? `
            <div class="${evalRes.score >= 70 ? 'feedback-ok' : evalRes.score >= 40 ? 'feedback-warn' : 'feedback-err'}" style="margin-top:10px; font-size:13.5px;">
              ${
                evalRes.error
                  ? evalRes.error
                  : `ระบบได้ยินคุณพูดว่า: "<strong>${evalRes.spoken}</strong>" — ความตรง ${evalRes.score}% ${
                      evalRes.score >= 75 ? '🎉 ชัดเจนมาก!' : '💪 ลองฟังต้นฉบับเน้นวรรณยุกต์แล้วพูดใหม่อีกครั้งนะครับ'
                    }`
              }
            </div>
          `
              : ''
          }
        </div>
      `;
    }).join('')}

    <div class="card" style="background:${ready ? 'var(--jade-soft)' : '#FFFDF9'}; border-color:${ready ? '#B7E1CE' : '#E5C7A8'}; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-top:20px;">
      <div>
        <strong style="color:${ready ? 'var(--jade)' : 'var(--ink)'}; font-size:16px;">
          ${ready ? '🎉 ผ่านด่านทดสอบของบทนี้ครบแล้ว!' : '🎯 เหลือเงื่อนไขก่อนผ่านบทเรียนนี้:'}
        </strong>
        <div style="font-size:13.5px; color:var(--ink-muted);">
          ${
            ready
              ? 'กดบันทึกเพื่อส่งคำศัพท์ + ประโยคเข้าคิวทบทวนระยะยาว (SRS) และปลดล็อกบทถัดไปทันที'
              : `เรียงประโยคถูก ${chk.buildersPassed.length}/${lesson.builders.length} ข้อ · ฝึกพูด ${chk.fallbackQuizPassed ? 'ผ่านควิซฟังแล้ว' : `${Math.min(2, chk.spokenLines.length)}/2 ประโยค`}`
          }
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-jade" id="finish-lesson-bottom" ${!ready ? 'disabled' : ''}>
          ${isDone ? '↻ เพิ่มคำศัพท์ลง SRS อีกครั้ง' : ready ? '✓ บันทึกผ่านบท & เพิ่มเข้า SRS' : '🔒 ทำด่านฝึกให้ครบก่อน'}
        </button>
        ${nextLesson && (isDone || app.state.settings.freeExplore) ? `<button class="btn btn-outline" id="go-next-lesson-btn">บทถัดไป: ${nextLesson.order}. ${nextLesson.title} →</button>` : ''}
      </div>
    </div>
  `;

  body.querySelector('#toggle-roleplay')?.addEventListener('click', () => {
    roleplayMode = !roleplayMode;
    renderSpeakingStep(body, app, lesson);
  });

  body.querySelector('#start-fallback-quiz')?.addEventListener('click', () => {
    const lines = lesson.dialogue.slice(0, 3);
    const allMeanings = lesson.dialogue.map((d) => d.meaning);
    fallbackQuiz = {
      lessonId: lesson.id,
      questions: lines.map((l) => {
        const wrong = allMeanings.filter((m) => m !== l.meaning).sort(() => Math.random() - 0.5).slice(0, 2);
        return {
          speakText: l.hanzi,
          answer: l.meaning,
          choices: [l.meaning, ...wrong].sort(() => Math.random() - 0.5),
          hanzi: l.hanzi,
          pinyin: l.pinyin,
        };
      }),
      index: 0,
      score: 0,
      answered: null,
      finished: false,
    };
    renderSpeakingStep(body, app, lesson);
    app.speak(fallbackQuiz.questions[0].speakText);
  });

  body.querySelectorAll('[data-speak-s]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(lesson.dialogue[Number(btn.dataset.speakS)].hanzi));
  });

  body.querySelectorAll('[data-record-line]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.recordLine);
      if (recordingLineIdx === idx) {
        const url = await speechEngine.stopRecording();
        recordingLineIdx = -1;
        if (url) {
          recordedAudioUrls[idx] = url;
          app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
          if (!chk.spokenLines.includes(idx)) chk.spokenLines.push(idx);
          recordActivity(app.state, 'speaking', 1);
        }
        renderCurriculumView(document.getElementById('app-content'), app);
      } else {
        try {
          if (recordingLineIdx !== -1) await speechEngine.stopRecording();
          await speechEngine.startRecording();
          recordingLineIdx = idx;
          renderSpeakingStep(body, app, lesson);
        } catch (err) {
          app.toast(err.message || 'ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้ไมค์');
        }
      }
    });
  });

  body.querySelectorAll('[data-eval-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.evalLine);
      if (listeningLineIdx === idx) {
        speechEngine.stopRecognition();
        listeningLineIdx = -1;
        renderSpeakingStep(body, app, lesson);
        return;
      }

      const expected = lesson.dialogue[idx].hanzi;
      listeningLineIdx = idx;
      renderSpeakingStep(body, app, lesson);

      speechEngine.startRecognition({
        onResult: (spoken, alternatives) => {
          let best = { spoken, score: scoreChineseSpeech(expected, spoken) };
          for (const alt of alternatives) {
            const sc = scoreChineseSpeech(expected, alt);
            if (sc > best.score) best = { spoken: alt, score: sc };
          }
          listeningLineIdx = -1;
          recognitionResult[idx] = best;
          app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
          if (best.score >= 50 && !chk.spokenLines.includes(idx)) chk.spokenLines.push(idx);
          recordActivity(app.state, 'speaking', 1);
          playFeedbackChime(best.score >= 70);
          renderCurriculumView(document.getElementById('app-content'), app);
        },
        onError: (msg) => {
          listeningLineIdx = -1;
          recognitionResult[idx] = { error: msg, score: 0 };
          renderSpeakingStep(body, app, lesson);
        },
        onEnd: () => {
          if (listeningLineIdx === idx) {
            listeningLineIdx = -1;
            renderSpeakingStep(body, app, lesson);
          }
        },
      });
    });
  });

  body.querySelector('#finish-lesson-bottom').addEventListener('click', () => {
    document.getElementById('complete-lesson-btn')?.click();
  });

  body.querySelector('#go-next-lesson-btn')?.addEventListener('click', () => {
    if (nextLesson) {
      setActiveLesson(nextLesson.id, 'vocab');
      renderCurriculumView(document.getElementById('app-content'), app);
      window.scrollTo(0, 0);
    }
  });
}

function renderLessonFallbackQuiz(body, app, lesson) {
  const fq = fallbackQuiz;
  if (fq.finished) {
    const passed = fq.score >= 2;
    if (passed) {
      const chk = getLessonCheck(app, lesson.id);
      chk.fallbackQuizPassed = true;
      saveState(app.state);
    }
    body.innerHTML = `
      <div class="srs-card">
        <div style="font-size:42px;">${passed ? '🎉' : '💪'}</div>
        <h2 style="margin:8px 0;">คุณฟังถูก ${fq.score} / ${fq.questions.length} ข้อ</h2>
        <p style="color:var(--ink-muted);">${passed ? 'ผ่านด่านฟังสำรองเรียบร้อยแล้ว! กลับไปกดบันทึกจบบทเรียนได้เลย' : 'ต้องถูกอย่างน้อย 2/3 ข้อ ลองฟังใหม่อีกครั้งนะครับ'}</p>
        <div style="display:flex; justify-content:center; gap:10px; margin-top:14px;">
          <button class="btn btn-primary" id="fq-done">กลับไปหน้าบทเรียน</button>
        </div>
      </div>
    `;
    body.querySelector('#fq-done').addEventListener('click', () => {
      fallbackQuiz = null;
      renderCurriculumView(document.getElementById('app-content'), app);
    });
    return;
  }

  const q = fq.questions[fq.index];
  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
        <span class="pill">ควิซฟังจบบท · ข้อ ${fq.index + 1}/${fq.questions.length}</span>
        <span class="pill pill-jade">ถูกแล้ว ${fq.score} (เกณฑ์ 2/3)</span>
      </div>
      <p style="color:var(--ink-muted);">กดฟังประโยคจากบทเรียน แล้วเลือกความหมายที่ถูกต้อง:</p>
      <button class="btn btn-primary" id="fq-play" style="margin:8px 0 16px;">🔊 ฟังประโยคนี้</button>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${q.choices.map((c) => {
          let cls = 'btn btn-outline';
          if (fq.answered) {
            if (c === q.answer) cls = 'btn btn-jade';
            else if (c === fq.answered) cls = 'btn btn-primary';
          }
          return `<button class="${cls}" data-fq-c="${c.replace(/"/g, '&quot;')}" ${fq.answered ? 'disabled' : ''} style="white-space:normal; text-align:left;">${c}</button>`;
        }).join('')}
      </div>
      ${
        fq.answered
          ? `
        <div class="${fq.answered === q.answer ? 'feedback-ok' : 'feedback-err'}" style="margin-top:14px;">
          ${q.hanzi} (${q.pinyin})
        </div>
        <button class="btn btn-primary" id="fq-next" style="margin-top:10px;">${fq.index + 1 < fq.questions.length ? 'ข้อถัดไป →' : 'ดูผลคะแนน'}</button>
      `
          : `<div style="margin-top:12px;"><button class="btn btn-outline btn-sm" id="fq-back">← กลับไปโหมดฝึกพูด</button></div>`
      }
    </div>
  `;

  body.querySelector('#fq-play').addEventListener('click', () => app.speak(q.speakText));
  body.querySelector('#fq-back')?.addEventListener('click', () => {
    fallbackQuiz = null;
    renderSpeakingStep(body, app, lesson);
  });
  body.querySelectorAll('[data-fq-c]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fq.answered = btn.dataset.fqC;
      const ok = fq.answered === q.answer;
      if (ok) fq.score++;
      playFeedbackChime(ok);
      renderLessonFallbackQuiz(body, app, lesson);
    });
  });
  body.querySelector('#fq-next')?.addEventListener('click', () => {
    fq.index++;
    fq.answered = null;
    if (fq.index >= fq.questions.length) fq.finished = true;
    renderLessonFallbackQuiz(body, app, lesson);
    if (!fq.finished) app.speak(fq.questions[fq.index].speakText);
  });
}
