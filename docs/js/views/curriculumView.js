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

export function setActiveLesson(lessonId, tab = 'vocab') {
  activeLessonId = lessonId;
  lessonTab = tab;
  builderStates = {};
  recordedAudioUrls = {};
  recognitionResult = {};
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
  const filteredTracks = selectedTrackId === 'all' ? TRACKS : TRACKS.filter((t) => t.id === selectedTrackId);

  container.innerHTML = `
    <div class="page-header">
      <h1>💬 บทเรียนสื่อสาร 4 หมวด (20 บท ครบทุกสถานการณ์จริง)</h1>
      <p>ทุกบทเรียนออกแบบเป็น 5 ขั้นตอน: คำศัพท์ในบริบท → บทสนทนาจริง → ไวยากรณ์เทียบไทย → ฝึกเรียงประโยค → ฝึกพูด Shadowing & Roleplay</p>
    </div>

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
            return `
              <div class="lesson-card ${isDone ? 'completed' : ''}" data-open-lesson="${lesson.id}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="pill">${lesson.level}</span>
                  ${isDone ? '<span class="pill pill-jade">✓ เรียนจบแล้ว</span>' : `<span style="font-size:12.5px; color:var(--ink-muted);">บทที่ ${lesson.order}</span>`}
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function renderLessonPlayer(container, app, lesson) {
  const isDone = (app.state.progress.completedLessons || []).includes(lesson.id);

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
      <button class="btn btn-outline btn-sm" id="back-to-tracks">← กลับหน้ารวมบทเรียน</button>
      <div style="display:flex; gap:8px; align-items:center;">
        ${isDone ? '<span class="pill pill-jade">✓ จบบทเรียนนี้แล้ว</span>' : ''}
        <button class="btn btn-jade btn-sm" id="complete-lesson-btn">
          ${isDone ? '↻ เพิ่มคำศัพท์ลง SRS อีกครั้ง' : '✓ บันทึกว่าจบบทเรียน & เพิ่มเข้า SRS'}
        </button>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px;">
      <span class="pill pill-primary">บทที่ ${lesson.order} · ${lesson.level}</span>
      <h1 style="margin:8px 0 4px; font-size:23px;">${lesson.title}</h1>
      <p style="margin:0; color:var(--ink-muted); font-size:14.5px;">${lesson.subtitle}</p>
    </div>

    <div class="tabs" style="gap:6px;">
      <button class="tab-btn ${lessonTab === 'vocab' ? 'active' : ''}" data-ltab="vocab" style="padding:7px 12px; font-size:13.5px;">1. คำศัพท์ (${lesson.vocab.length})</button>
      <button class="tab-btn ${lessonTab === 'dialogue' ? 'active' : ''}" data-ltab="dialogue" style="padding:7px 12px; font-size:13.5px;">2. บทสนทนาจริง</button>
      <button class="tab-btn ${lessonTab === 'grammar' ? 'active' : ''}" data-ltab="grammar" style="padding:7px 12px; font-size:13.5px;">3. ไวยากรณ์</button>
      <button class="tab-btn ${lessonTab === 'practice' ? 'active' : ''}" data-ltab="practice" style="padding:7px 12px; font-size:13.5px;">4. เรียงประโยค</button>
      <button class="tab-btn ${lessonTab === 'speak' ? 'active' : ''}" data-ltab="speak" style="padding:7px 12px; font-size:13.5px;">5. ฝึกพูด Shadowing</button>
    </div>

    <div id="lesson-step-body"></div>
  `;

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
      if (isRight) app.speak(lesson.builders[bIdx].answer);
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

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div style="flex:1; min-width:260px;">
        <strong>🎙️ ห้องฝึกพูด Shadowing & ตรวจจับเสียงพูด (Roleplay Studio)</strong>
        <p style="margin:5px 0 0; font-size:14px; color:var(--ink-muted);">
          1) กด <strong>🔊 ฟังต้นฉบับ</strong> → 2) กด <strong>🔴 อัดเสียงตัวเอง</strong> ฟังเทียบ หรือกด <strong>🎤 ตรวจเสียงพูด</strong> เพื่อเช็กว่าคนจีนฟังคุณออกกี่เปอร์เซ็นต์
        </p>
      </div>
      <button class="btn ${roleplayMode ? 'btn-primary' : 'btn-outline'} btn-sm" id="toggle-roleplay">
        ${roleplayMode ? '🎭 ปิดโหมดสวมบทบาท (Roleplay)' : '🎭 เปิดโหมดสวมบทบาท (ซ่อนเฉลยฝั่งคุณ)'}
      </button>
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

    <div class="card" style="background:var(--jade-soft); border-color:#B7E1CE; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-top:20px;">
      <div>
        <strong style="color:var(--jade); font-size:16px;">🎉 ฝึกครบทั้ง 5 ขั้นตอนของบทนี้แล้ว!</strong>
        <div style="font-size:13.5px; color:var(--ink-muted);">บันทึกว่าเรียนจบเพื่อส่งคำศัพท์ + ประโยคเข้าคิวทบทวนระยะยาว (SRS) อัตโนมัติ</div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-jade" id="finish-lesson-bottom">
          ${isDone ? '↻ เพิ่มคำศัพท์ลง SRS อีกครั้ง' : '✓ บันทึกจบบทเรียน & เพิ่มเข้า SRS'}
        </button>
        ${nextLesson ? `<button class="btn btn-outline" id="go-next-lesson-btn">บทถัดไป: ${nextLesson.order}. ${nextLesson.title} →</button>` : ''}
      </div>
    </div>
  `;

  body.querySelector('#toggle-roleplay')?.addEventListener('click', () => {
    roleplayMode = !roleplayMode;
    renderSpeakingStep(body, app, lesson);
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
          recordActivity(app.state, 'speaking', 1);
        }
        renderSpeakingStep(body, app, lesson);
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
          recordActivity(app.state, 'speaking', 1);
          playFeedbackChime(best.score >= 70);
          renderSpeakingStep(body, app, lesson);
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}
