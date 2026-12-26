// Curriculum Track Browser & 5-Step Active Lesson Player
// Per-track progression, honest speaking gate (VAD + self-confirm), separated listening-fallback status,
// tap-to-reveal Roleplay, multi-voice dialogue, hash routing, and Lesson Completion Celebration!
import { ALL_LESSONS, getOrderedTracks, getLessonById, getLessonItemIds } from '../data/curriculumIndex.js';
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
let revealedRoleplayLines = new Set();
let recordedClips = {}; // { [lineIdx]: { url, hasVoice, confirmed } }
let recognitionResult = {}; // { [lineIdx]: { spoken, score, error } }
let fallbackQuiz = null;
let celebrationSummary = null;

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

/**
 * Unlock the 1st lesson of EVERY track so learners can start with their chosen goal track
 * (Daily / Travel / Business / Casual), while locking subsequent lessons inside each track!
 */
function isLessonUnlocked(app, lesson, trackLessons) {
  if (app.state.settings.freeExplore) return true;
  const idx = trackLessons.findIndex((l) => l.id === lesson.id);
  if (idx <= 0) return true;
  const prevInTrack = trackLessons[idx - 1];
  return (app.state.progress.completedLessons || []).includes(prevInTrack.id);
}

function getLessonGateStatus(app, lesson) {
  const chk = getLessonCheck(app, lesson.id);
  const buildersCount = chk.buildersPassed.length;
  const buildersTotal = lesson.builders.length;
  const spokenCount = chk.spokenLines.length;
  const buildersOk = buildersCount >= buildersTotal;
  const spokenOk = spokenCount >= 2;
  const listeningFallbackOnly = !spokenOk && Boolean(chk.fallbackQuizPassed);
  const ready = app.state.settings.freeExplore || (buildersOk && (spokenOk || listeningFallbackOnly));
  return { chk, buildersCount, buildersTotal, spokenCount, buildersOk, spokenOk, listeningFallbackOnly, ready };
}

export function setActiveLesson(lessonId, tab = 'vocab') {
  activeLessonId = lessonId;
  lessonTab = tab;
  builderStates = {};
  recordedClips = {};
  recognitionResult = {};
  revealedRoleplayLines = new Set();
  fallbackQuiz = null;
  celebrationSummary = null;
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
  if (activeLessonId) app.setHashSilently(`lesson/${activeLessonId}/${tab}`);
  renderCurriculumView(document.getElementById('app-content'), app);
  window.scrollTo(0, 0);
}

export function renderCurriculumView(container, app) {
  if (activeLessonId) {
    const lesson = getLessonById(activeLessonId);
    if (lesson) {
      if (celebrationSummary && celebrationSummary.lessonId === lesson.id) {
        renderCelebrationView(container, app, lesson, celebrationSummary);
        return;
      }
      renderLessonPlayer(container, app, lesson);
      return;
    }
  }
  renderTrackBrowser(container, app);
}

function renderTrackBrowser(container, app) {
  const completed = app.state.progress.completedLessons || [];
  const stage0Done = (app.state.progress.stage0Steps || []).length;
  const orderedTracks = getOrderedTracks(app.state.settings.learningGoal);
  const filteredTracks = selectedTrackId === 'all' ? orderedTracks : orderedTracks.filter((t) => t.id === selectedTrackId);

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
      <h1 style="margin:0; font-size:21px;">💬 บทเรียน 4 หมวด (${ALL_LESSONS.length} บท)</h1>
      <label class="pill" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:6px 11px;">
        <input type="checkbox" id="toggle-free-explore-cur" ${app.state.settings.freeExplore ? 'checked' : ''} style="accent-color:var(--primary);" />
        <span>เปิดดูทุกบทอิสระ</span>
      </label>
    </div>

    ${
      stage0Done < 5
        ? `
      <div class="card-soft" style="margin-bottom:14px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <span style="font-size:13.5px;">🎵 ด่าน 0 (พินอิน & วรรณยุกต์): ผ่านแล้ว <strong>${stage0Done}/5 ขั้น</strong> — แนะนำปูเสียงก่อนจะพูดชัดขึ้นมาก</span>
        <button class="btn btn-soft btn-sm" id="go-stage0-from-cur">ไปด่าน 0 →</button>
      </div>
    `
        : ''
    }

    <div class="tabs tabs-scroll" style="margin-bottom:16px;">
      <button class="tab-btn ${selectedTrackId === 'all' ? 'active' : ''}" data-track="all">ทั้งหมด (${ALL_LESSONS.length})</button>
      ${orderedTracks.map((t) => `
        <button class="tab-btn ${selectedTrackId === t.id ? 'active' : ''}" data-track="${t.id}">${t.icon} ${t.shortName} (${t.lessons.length})</button>
      `).join('')}
    </div>

    ${filteredTracks.map((track) => `
      <div style="margin-bottom:24px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <h2 style="margin:0; font-size:18px;">${track.icon} ${track.name}</h2>
          <span class="pill" style="background:${track.color}18; color:${track.color};">${track.badge}</span>
        </div>
        <p style="margin:0 0 12px; font-size:13.5px; color:var(--ink-muted);">${track.description}</p>
        <div class="grid-2">
          ${track.lessons.map((lesson, idx) => {
            const isDone = completed.includes(lesson.id);
            const unlocked = isLessonUnlocked(app, lesson, track.lessons);
            const gate = getLessonGateStatus(app, lesson);
            const badgeHTML = isDone
              ? gate.listeningFallbackOnly
                ? '<span class="pill pill-amber">✓ ผ่านด้วยการฟัง (ยังไม่พูด)</span>'
                : '<span class="pill pill-jade">✓ ผ่านด่านแล้ว</span>'
              : unlocked
              ? '<span class="pill pill-primary">▶ เปิดเรียนได้</span>'
              : `<span class="pill">🔒 ผ่านบทที่ ${track.lessons[idx - 1].order} ก่อน</span>`;

            return `
              <div class="lesson-card ${isDone ? 'completed' : ''}" ${unlocked ? `data-open-lesson="${lesson.id}"` : 'data-locked-lesson="1"'} style="${!unlocked ? 'opacity:0.6; cursor:not-allowed;' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="pill">${lesson.level}</span>
                  ${badgeHTML}
                </div>
                <div style="font-size:16px; font-weight:700;">${lesson.order}. ${lesson.title}</div>
                <div style="font-size:13px; color:var(--ink-muted);">${lesson.subtitle}</div>
                <div style="display:flex; gap:10px; font-size:12px; color:var(--ink-muted); margin-top:auto; padding-top:4px;">
                  <span>📝 ${lesson.vocab.length} ศัพท์</span>
                  <span>💬 ${lesson.dialogue.length} บทพูด</span>
                  <span>🧩 ${lesson.builders.length} เรียงประโยค</span>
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
    card.addEventListener('click', () => app.openLesson(card.dataset.openLesson, 'vocab'));
  });

  container.querySelectorAll('[data-locked-lesson]').forEach((card) => {
    card.addEventListener('click', () => {
      app.toast('ผ่านบทก่อนหน้าในหมวดนี้ก่อน หรือเปิดสวิตช์ "เปิดดูทุกบทอิสระ" ด้านบนครับ');
    });
  });
}

function renderLessonPlayer(container, app, lesson) {
  const isDone = (app.state.progress.completedLessons || []).includes(lesson.id);
  const gate = getLessonGateStatus(app, lesson);

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
      <button class="btn btn-outline btn-sm" id="back-to-tracks">← รวมบทเรียน</button>
      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
        <span class="pill pill-primary">บทที่ ${lesson.order}</span>
        ${
          isDone
            ? gate.listeningFallbackOnly
              ? '<span class="pill pill-amber">✓ ผ่านด้วยการฟัง</span>'
              : '<span class="pill pill-jade">✓ ผ่านแล้ว</span>'
            : ''
        }
      </div>
    </div>

    <div class="card" style="padding:14px 16px; margin-bottom:12px;">
      <h1 style="margin:0 0 3px; font-size:20px;">${lesson.title}</h1>
      <div style="font-size:13.5px; color:var(--ink-muted); margin-bottom:10px;">${lesson.subtitle}</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="pill ${gate.buildersOk ? 'pill-jade' : 'pill-amber'}" data-jump-tab="practice" style="border:none; cursor:pointer;">
          ${gate.buildersOk ? '✓' : '○'} เรียงประโยค (${gate.buildersCount}/${gate.buildersTotal})
        </button>
        <button class="pill ${gate.spokenOk ? 'pill-jade' : gate.listeningFallbackOnly ? 'pill-indigo' : 'pill-amber'}" data-jump-tab="speak" style="border:none; cursor:pointer;">
          ${gate.spokenOk ? '✓ ฝึกพูดครบ (2/2)' : gate.listeningFallbackOnly ? '🎧 ผ่านด้วยการฟัง (ยังไม่พูด)' : `○ ฝึกพูด (${gate.spokenCount}/2)`}
        </button>
      </div>
    </div>

    <div class="tabs tabs-scroll" style="gap:6px; margin-bottom:14px;">
      <button class="tab-btn ${lessonTab === 'vocab' ? 'active' : ''}" data-ltab="vocab" style="padding:7px 12px; font-size:13.5px;">1. คำศัพท์ (${lesson.vocab.length})</button>
      <button class="tab-btn ${lessonTab === 'dialogue' ? 'active' : ''}" data-ltab="dialogue" style="padding:7px 12px; font-size:13.5px;">2. บทสนทนา</button>
      <button class="tab-btn ${lessonTab === 'grammar' ? 'active' : ''}" data-ltab="grammar" style="padding:7px 12px; font-size:13.5px;">3. ไวยากรณ์</button>
      <button class="tab-btn ${lessonTab === 'practice' ? 'active' : ''}" data-ltab="practice" style="padding:7px 12px; font-size:13.5px;">${gate.buildersOk ? '✓ ' : ''}4. เรียงประโยค</button>
      <button class="tab-btn ${lessonTab === 'speak' ? 'active' : ''}" data-ltab="speak" style="padding:7px 12px; font-size:13.5px;">${gate.spokenOk ? '✓ ' : ''}5. ฝึกพูด</button>
    </div>

    <div id="lesson-step-body"></div>
  `;

  container.querySelector('#back-to-tracks').addEventListener('click', () => {
    speechEngine.cancelSequence();
    setActiveLesson(null);
    app.navigate('curriculum');
  });

  container.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => goLessonTab(btn.dataset.jumpTab, app));
  });

  container.querySelectorAll('[data-ltab]').forEach((btn) => {
    btn.addEventListener('click', () => goLessonTab(btn.dataset.ltab, app));
  });

  const body = container.querySelector('#lesson-step-body');
  if (lessonTab === 'vocab') renderVocabStep(body, app, lesson);
  else if (lessonTab === 'dialogue') renderDialogueStep(body, app, lesson);
  else if (lessonTab === 'grammar') renderGrammarStep(body, app, lesson);
  else if (lessonTab === 'practice') renderPracticeStep(body, app, lesson);
  else if (lessonTab === 'speak') renderSpeakingStep(body, app, lesson);
}

function renderReadingAndHint(app, reading, hint) {
  const { showPinyin, showThaiPhonetic, toneColors } = app.state.settings;
  const formatted = app.pack?.formatReadingHTML
    ? app.pack.formatReadingHTML(reading, toneColors)
    : formatTonePinyinHTML(reading, toneColors);
  return `
    ${showPinyin && reading ? `<div class="pinyin-line">${formatted}</div>` : ''}
    ${showThaiPhonetic && hint ? `<div class="thai-phonetic">เทียบเสียง: ${hint}</div>` : ''}
  `;
}

function renderVocabStep(body, app, lesson) {
  body.innerHTML = `
    <div class="grid-2">
      ${lesson.vocab.map((v) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <div class="hanzi-md">${v.text}</div>
              ${renderReadingAndHint(app, v.reading, v.pronunciationHint)}
            </div>
            <button class="speak-btn" data-speak="${v.text}">🔊 ฟัง</button>
          </div>
          <div class="meaning-line"><strong>${v.meaning}</strong></div>
          <div class="cue-line">💡 ${v.note}</div>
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
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="play-all-dialogue">
          ${isPlayingDialogue ? '⏹ หยุดเล่น' : '▶ ฟังทั้งบทสนทนา'}
        </button>
        <button class="btn btn-outline btn-sm" id="toggle-hide-meaning">
          ${hideTranslationInDialogue ? '👁️ แสดงคำแปล' : '🙈 ซ่อนคำแปล'}
        </button>
      </div>
    </div>

    ${lesson.dialogue.map((line, idx) => `
      <div class="dialogue-row ${line.speaker === 'B' ? 'speaker-b' : 'speaker-a'} ${speakingLineIdx === idx ? 'speaking-now' : ''}" data-line-idx="${idx}">
        <span class="speaker-tag">${line.role}</span>
        <div style="flex:1;">
          <div class="hanzi-md" style="font-size:20px;">${line.text}</div>
          ${renderReadingAndHint(app, line.reading, line.pronunciationHint)}
          ${!hideTranslationInDialogue ? `<div class="meaning-line" style="color:var(--ink-muted);">${line.meaning}</div>` : ''}
        </div>
        <button class="speak-btn" data-speak-line="${idx}">🔊 ฟัง</button>
      </div>
    `).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between; gap:10px;">
      <button class="btn btn-outline" id="prev-to-vocab">← คำศัพท์</button>
      <button class="btn btn-primary" id="next-to-grammar">ต่อไป: ไวยากรณ์ →</button>
    </div>
  `;

  body.querySelectorAll('[data-speak-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.speakLine);
      const line = lesson.dialogue[idx];
      app.speak(line.text, line.speaker === 'B' ? 1 : 0);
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

    const lines = lesson.dialogue.map((d) => ({
      text: d.text,
      speakerIndex: d.speaker === 'B' ? 1 : 0,
    }));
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
      <div class="card" style="margin-bottom:14px;">
        <span class="pill pill-indigo">โครงสร้างที่ ${idx + 1}</span>
        <h3 style="margin:8px 0 6px; font-size:17.5px; color:var(--primary);">${g.pattern}</h3>
        <p style="margin:0 0 12px; font-size:14px;">${g.explanation}</p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${g.examples.map((ex) => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 13px; background:var(--surface-soft); border-radius:10px;">
              <div>
                <div style="font-size:18px; font-weight:700;">${ex.text}</div>
                ${app.state.settings.showPinyin ? `<div style="font-size:14px;">${formatTonePinyinHTML(ex.reading, app.state.settings.toneColors)}</div>` : ''}
                <div style="font-size:13.5px; color:var(--ink-muted);">${ex.meaning}</div>
              </div>
              <button class="speak-btn" data-speak="${ex.text}">🔊 ฟัง</button>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between; gap:10px;">
      <button class="btn btn-outline" id="prev-to-dialogue">← บทสนทนา</button>
      <button class="btn btn-primary" id="next-to-practice">ต่อไป: เรียงประโยค →</button>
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
  if (arr.length > 1 && arr.every((x, i) => x.origIdx === i)) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

function renderPracticeStep(body, app, lesson) {
  const chk = getLessonCheck(app, lesson.id);
  lesson.builders.forEach((b, idx) => {
    if (!builderStates[idx]) {
      const indexed = b.tokens.map((text, i) => ({ text, origIdx: i }));
      builderStates[idx] = {
        shuffled: shuffleGuaranteed(indexed),
        picked: [],
        status: chk.buildersPassed.includes(idx) ? 'ok' : null,
        showHint: false,
      };
    }
  });

  body.innerHTML = `
    <div style="font-size:13.5px; color:var(--ink-muted); margin-bottom:12px;">
      🧩 เรียงคำให้ครบทั้ง <strong>${lesson.builders.length} ข้อ</strong> (ผ่านแล้ว ${chk.buildersPassed.length}/${lesson.builders.length})
    </div>

    ${lesson.builders.map((b, idx) => {
      const st = builderStates[idx];
      const pickedSet = new Set(st.picked);
      return `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="pill ${st.status === 'ok' ? 'pill-jade' : ''}">${st.status === 'ok' ? '✓ ผ่านแล้ว · ' : ''}ข้อที่ ${idx + 1}</span>
            <button class="speak-btn" data-speak="${b.answer}">🔊 ฟังคำใบ้</button>
          </div>
          <div style="font-size:16px; font-weight:700; margin-top:8px;">"${b.meaning}"</div>

          <div class="token-tray" data-tray="${idx}">
            ${
              st.picked.length === 0
                ? '<span style="color:var(--ink-muted); font-size:13.5px; align-self:center;">แตะเลือกคำด้านล่างเพื่อเรียงประโยค...</span>'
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
            <button class="btn btn-outline btn-sm" data-reset-builder="${idx}">ล้าง</button>
            ${st.status === 'err' && !st.showHint ? `<button class="btn btn-soft btn-sm" data-hint-builder="${idx}">💡 ดูเฉลย</button>` : ''}
          </div>

          ${
            st.status === 'ok'
              ? `<div class="feedback-ok" style="margin-top:10px;">✓ ถูกต้องยอดเยี่ยม! "${b.answer}"</div>`
              : st.status === 'err'
              ? `<div class="feedback-err" style="margin-top:10px;">✗ ยังไม่ตรงลำดับครับ ลองแตะคำสีแดงเพื่อเอาออกแล้วเรียงใหม่${st.showHint ? ` — เฉลย: <strong>${b.answer}</strong>` : ''}</div>`
              : ''
          }
        </div>
      `;
    }).join('')}

    <div style="margin-top:20px; display:flex; justify-content:space-between; gap:10px;">
      <button class="btn btn-outline" id="prev-to-grammar">← ไวยากรณ์</button>
      <button class="btn btn-primary" id="next-to-speak">ต่อไป: ฝึกพูด Shadowing →</button>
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
        if (!chk.buildersPassed.includes(bIdx)) chk.buildersPassed.push(bIdx);
        recordActivity(app.state, 'practice', 1, { countsForStreak: true });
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
  const isDone = (app.state.progress.completedLessons || []).includes(lesson.id);
  const gate = getLessonGateStatus(app, lesson);

  if (fallbackQuiz && fallbackQuiz.lessonId === lesson.id) {
    renderLessonFallbackQuiz(body, app, lesson);
    return;
  }

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div style="flex:1; min-width:240px;">
        <strong>🎙️ ด่านฝึกพูดออกเสียง (เป้าหมาย: พูดชัดอย่างน้อย 2 ประโยค)</strong>
        <div style="font-size:13.5px; color:var(--ink-muted); margin-top:3px;">
          กด <strong>🔴 อัดเสียงตัวเอง</strong> → ฟังเทียบต้นฉบับแล้วกดยืนยันว่าพูดชัด หรือกด <strong>🎤 ตรวจเสียง</strong> (ตอนนี้ ${gate.spokenCount}/2 ประโยค)
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn ${roleplayMode ? 'btn-primary' : 'btn-outline'} btn-sm" id="toggle-roleplay">
          ${roleplayMode ? '🎭 ปิดสวมบทบาท' : '🎭 สวมบทบาท (ซ่อนฝั่งคุณ)'}
        </button>
        <button class="btn btn-outline btn-sm" id="start-fallback-quiz">🎧 ไม่มีไมค์? ควิซฟังแทน</button>
      </div>
    </div>

    ${lesson.dialogue.map((line, idx) => {
      const isRec = recordingLineIdx === idx;
      const isListening = listeningLineIdx === idx;
      const clip = recordedClips[idx];
      const evalRes = recognitionResult[idx];
      const isUserRole = line.learnerTurn;
      const isRevealed = revealedRoleplayLines.has(idx);
      const blurClass = roleplayMode && isUserRole ? `roleplay-hidden ${isRevealed ? 'revealed' : ''}` : '';
      const lineSpokenDone = gate.chk.spokenLines.includes(idx);

      return `
        <div class="card" style="margin-bottom:12px; ${isUserRole ? 'border-left:4px solid var(--primary);' : ''} ${lineSpokenDone ? 'border-color:#86EFAC;' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pill ${lineSpokenDone ? 'pill-jade' : isUserRole ? 'pill-primary' : 'pill-indigo'}">
              ${lineSpokenDone ? '✓ พูดผ่านแล้ว · ' : isUserRole ? '🎯 ตาคุณพูด · ' : ''}${line.role} (#${idx + 1})
            </span>
            <button class="speak-btn" data-speak-s="${idx}">🔊 ฟังต้นฉบับ</button>
          </div>

          <div class="${blurClass}" ${blurClass ? `data-peek-roleplay="${idx}"` : ''}>
            <div class="hanzi-md" style="margin-top:8px; font-size:20px;">${line.text}</div>
            ${renderReadingAndHint(app, line.reading, line.pronunciationHint)}
          </div>
          <div style="font-size:14px; color:var(--ink); font-weight:${isUserRole && roleplayMode ? '700' : '400'}; margin-top:4px;">
            ${line.meaning}
            ${blurClass ? `<span style="font-size:12px; color:var(--primary); font-weight:600;"> (${isRevealed ? 'แตะข้อความเพื่อซ่อนอีกครั้ง' : 'แตะที่ข้อความเบลอเพื่อแอบดู'})</span>` : ''}
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
            <button class="btn ${isRec ? 'btn-primary pulse-recording' : 'btn-outline'} btn-sm" data-record-line="${idx}">
              ${isRec ? '⏹ หยุดอัดเสียง' : '🔴 อัดเสียงตัวเอง'}
            </button>
            ${
              canRecognize
                ? `<button class="btn ${isListening ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" data-eval-line="${idx}">
                    ${isListening ? '🎧 กำลังฟัง... พูดเลย!' : '🎤 ตรวจเสียง (คำแนะนำ)'}
                  </button>`
                : ''
            }
          </div>

          ${
            clip
              ? `
            <div class="speech-box">
              ${
                !clip.hasVoice
                  ? `<div class="feedback-warn" style="font-size:13px;">⚠ ไม่ได้ยินเสียงพูดในคลิปที่อัดครับ ลองพูดให้ดังขึ้นใกล้ไมค์แล้วอัดใหม่นะครับ</div>`
                  : `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                  <audio controls src="${clip.url}" style="height:34px; flex:1; min-width:190px;"></audio>
                  ${
                    lineSpokenDone
                      ? '<span class="pill pill-jade">✓ ยืนยันว่าพูดชัดแล้ว</span>'
                      : `<button class="btn btn-jade btn-sm" data-confirm-spoken="${idx}">✓ ฟังเสียงตัวเองแล้ว ฉันพูดชัดได้</button>`
                  }
                </div>
              `
              }
            </div>
          `
              : ''
          }

          ${
            evalRes
              ? `
            <div class="${evalRes.score >= 70 ? 'feedback-ok' : evalRes.score >= 40 ? 'feedback-warn' : 'feedback-err'}" style="margin-top:10px; font-size:13px;">
              ${
                evalRes.error
                  ? evalRes.error
                  : `ระบบได้ยินว่า: "<strong>${evalRes.spoken}</strong>" (เทียบคำตรง ${evalRes.score}% — ใช้เป็นคำแนะนำควบคู่กับฟังเสียงตัวเองนะครับ)`
              }
            </div>
          `
              : ''
          }
        </div>
      `;
    }).join('')}

    <div class="card" style="background:${gate.ready ? 'var(--jade-soft)' : '#FFFDF9'}; border-color:${gate.ready ? '#B7E1CE' : '#E5C7A8'}; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-top:18px;">
      <div>
        <strong style="color:${gate.ready ? 'var(--jade)' : 'var(--ink)'}; font-size:16px;">
          ${
            gate.ready
              ? gate.listeningFallbackOnly
                ? '🎧 ผ่านเงื่อนไขด้วยการฟัง (ยังไม่ได้ฝึกพูด)'
                : '🎉 ผ่านครบทุกด่านของบทนี้แล้ว!'
              : '🎯 เงื่อนไขก่อนบันทึกผ่านบทนี้:'
          }
        </strong>
        <div style="font-size:13.5px; color:var(--ink-muted); margin-top:2px;">
          เรียงประโยค ${gate.buildersCount}/${gate.buildersTotal} ข้อ · ฝึกพูด ${gate.spokenCount}/2 ประโยค ${gate.listeningFallbackOnly ? '(ผ่านด้วยควิซฟังแทน)' : ''}
        </div>
      </div>
      <button class="btn btn-jade" id="finish-lesson-bottom" ${!gate.ready ? 'disabled' : ''}>
        ${
          isDone
            ? '↻ อัปเดตการ์ด SRS ของบทนี้'
            : gate.ready
            ? '✓ บันทึกผ่านบทเรียน & เพิ่มเข้า SRS'
            : '🔒 ทำด่านฝึกให้ครบก่อน'
        }
      </button>
    </div>
  `;

  body.querySelector('#toggle-roleplay')?.addEventListener('click', () => {
    roleplayMode = !roleplayMode;
    revealedRoleplayLines = new Set();
    renderSpeakingStep(body, app, lesson);
  });

  body.querySelectorAll('[data-peek-roleplay]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.peekRoleplay);
      if (revealedRoleplayLines.has(idx)) revealedRoleplayLines.delete(idx);
      else revealedRoleplayLines.add(idx);
      renderSpeakingStep(body, app, lesson);
    });
  });

  body.querySelector('#start-fallback-quiz')?.addEventListener('click', () => {
    const lines = lesson.dialogue.slice(0, 3);
    const allMeanings = lesson.dialogue.map((d) => d.meaning);
    fallbackQuiz = {
      lessonId: lesson.id,
      questions: lines.map((l) => {
        const wrong = allMeanings.filter((m) => m !== l.meaning).sort(() => Math.random() - 0.5).slice(0, 2);
        return {
          speakText: l.text,
          answer: l.meaning,
          choices: [l.meaning, ...wrong].sort(() => Math.random() - 0.5),
          text: l.text,
          reading: l.reading,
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
    btn.addEventListener('click', () => {
      const line = lesson.dialogue[Number(btn.dataset.speakS)];
      app.speak(line.text, line.speaker === 'B' ? 1 : 0);
    });
  });

  body.querySelectorAll('[data-record-line]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.recordLine);
      if (recordingLineIdx === idx) {
        const { url, hasVoice } = await speechEngine.stopRecording();
        recordingLineIdx = -1;
        recordedClips[idx] = { url, hasVoice, confirmed: false };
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

  // Explicit learner self-confirmation after recording & listening back
  body.querySelectorAll('[data-confirm-spoken]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.confirmSpoken);
      if (!gate.chk.spokenLines.includes(idx)) gate.chk.spokenLines.push(idx);
      app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
      recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
      playFeedbackChime(true);
      renderCurriculumView(document.getElementById('app-content'), app);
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

      const expected = lesson.dialogue[idx].text;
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
          if (best.score >= 60 && !gate.chk.spokenLines.includes(idx)) {
            gate.chk.spokenLines.push(idx);
          }
          recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
          playFeedbackChime(best.score >= 60);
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
    const itemIds = getLessonItemIds(lesson);
    const added = enrollLessonItemsInSRS(app.state, itemIds);
    if (!app.state.progress.completedLessons.includes(lesson.id)) {
      app.state.progress.completedLessons.push(lesson.id);
      recordActivity(app.state, 'lessons', 1, { countsForStreak: true });
    } else {
      saveState(app.state);
    }
    app.updateSrsBadge();
    playFeedbackChime(true);
    celebrationSummary = {
      lessonId: lesson.id,
      addedSrs: added,
      totalVocab: lesson.vocab.length,
      spokenCount: gate.spokenCount,
      listeningFallbackOnly: gate.listeningFallbackOnly,
    };
    renderCurriculumView(document.getElementById('app-content'), app);
    window.scrollTo(0, 0);
  });
}

function renderCelebrationView(container, app, lesson, summary) {
  const nextLesson = ALL_LESSONS.find((l) => l.order === lesson.order + 1) || null;
  container.innerHTML = `
    <div class="celebration-card">
      <div style="font-size:52px;">🎉</div>
      <h1 style="margin:8px 0 4px; color:var(--jade); font-size:24px;">ยินดีด้วย! จบบทที่ ${lesson.order} แล้ว</h1>
      <div style="font-size:16px; font-weight:600; margin-bottom:14px;">${lesson.title}</div>

      ${
        summary.listeningFallbackOnly
          ? `<div class="feedback-warn" style="margin-bottom:14px; font-size:13.5px;">🎧 บทนี้ผ่านด้วยควิซฟัง (ยังไม่ได้ฝึกพูดจริง) — เมื่อมีไมค์ว่างๆ แนะนำกลับมาฝึกออกเสียงซ้ำนะครับ!</div>`
          : ''
      }

      <div class="grid-3" style="margin:16px 0;">
        <div class="stat-card">
          <div class="stat-label">คำศัพท์ในบท</div>
          <div class="stat-value" style="font-size:22px;">${summary.totalVocab} คำ</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">การ์ดใหม่เข้า SRS</div>
          <div class="stat-value" style="font-size:22px; color:var(--primary);">+${summary.addedSrs} ใบ</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">ฝึกพูดในบทนี้</div>
          <div class="stat-value" style="font-size:22px; color:var(--jade);">${summary.spokenCount} ประโยค</div>
        </div>
      </div>

      <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:18px;">
        ${nextLesson ? `<button class="btn btn-primary" id="cel-next-lesson">▶ ไปต่อบทที่ ${nextLesson.order}: ${nextLesson.title} →</button>` : ''}
        <button class="btn btn-jade" id="cel-go-srs">🧠 ทบทวน SRS ทันที</button>
        <button class="btn btn-outline" id="cel-back-tracks">กลับหน้ารวมบทเรียน</button>
      </div>
    </div>
  `;

  container.querySelector('#cel-next-lesson')?.addEventListener('click', () => {
    if (nextLesson) app.openLesson(nextLesson.id, 'vocab');
  });
  container.querySelector('#cel-go-srs').addEventListener('click', () => app.navigate('srs'));
  container.querySelector('#cel-back-tracks').addEventListener('click', () => {
    setActiveLesson(null);
    app.navigate('curriculum');
  });
}

function renderLessonFallbackQuiz(body, app, lesson) {
  const fq = fallbackQuiz;
  if (fq.finished) {
    const passed = fq.score >= 2;
    if (passed) {
      const chk = getLessonCheck(app, lesson.id);
      chk.fallbackQuizPassed = true;
      recordActivity(app.state, 'practice', 1, { countsForStreak: true });
    }
    body.innerHTML = `
      <div class="srs-card">
        <div style="font-size:42px;">${passed ? '🎧' : '💪'}</div>
        <h2 style="margin:8px 0;">คุณฟังถูก ${fq.score} / ${fq.questions.length} ข้อ</h2>
        <p style="color:var(--ink-muted);">${passed ? 'ผ่านด่านฟังสำรองเรียบร้อย! (ระบบจะติดป้ายว่าผ่านด้วยการฟัง เพื่อเตือนให้กลับมาฝึกพูดเมื่อสะดวกครับ)' : 'ต้องถูกอย่างน้อย 2/3 ข้อ ลองฟังใหม่อีกครั้งนะครับ'}</p>
        <button class="btn btn-primary" id="fq-done" style="margin-top:12px;">กลับไปหน้าบทเรียน</button>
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
        <span class="pill">ควิซฟังสำรอง · ข้อ ${fq.index + 1}/${fq.questions.length}</span>
        <span class="pill pill-jade">ถูก ${fq.score} (เกณฑ์ 2/3)</span>
      </div>
      <p style="color:var(--ink-muted);">ฟังประโยคจากบทเรียน แล้วเลือกความหมายที่ถูกต้อง:</p>
      <button class="btn btn-primary" id="fq-play" style="margin:8px 0 14px;">🔊 ฟังประโยคนี้</button>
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
          ${q.text} (${q.reading})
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
