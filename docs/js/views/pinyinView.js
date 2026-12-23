// Stage 0: Speak-First Guided Pinyin & Tone Mastery Lab with Checkpoint Gates
import {
  PINYIN_INITIAL_GROUPS,
  PINYIN_FINALS,
  MANDARIN_TONES,
  TONE_SANDHI_RULES,
  TONE_PAIRS,
  CONTRAST_DRILLS,
} from '../data/pinyinData.js';
import { formatTonePinyinHTML, scoreChineseSpeech } from '../engine/srs.js';
import { playToneContour, playFeedbackChime } from '../engine/toneAudio.js';
import { recordAndAnalyzeTone } from '../engine/pitchDetector.js';
import { speechEngine } from '../engine/speech.js';
import { recordActivity, saveState } from '../engine/storage.js';

const STAGE0_ORDER = ['tones', 'initials', 'finals', 'pairs', 'contrast'];
const STEP_META = {
  tones: { num: 1, label: '1. วรรณยุกต์ 4 เสียง', next: 'initials', nextTitle: 'ขั้นที่ 2: พยัญชนะ 23 เสียง' },
  initials: { num: 2, label: '2. พยัญชนะ 23 เสียง', next: 'finals', nextTitle: 'ขั้นที่ 3: สระเดี่ยว & ประสม' },
  finals: { num: 3, label: '3. สระเดี่ยว & ประสม', next: 'pairs', nextTitle: 'ขั้นที่ 4: คู่เสียงวรรณยุกต์' },
  pairs: { num: 4, label: '4. คู่เสียงวรรณยุกต์', next: 'contrast', nextTitle: 'ขั้นที่ 5: แยกเสียงสับสน' },
  contrast: { num: 5, label: '5. แยกเสียงสับสน', next: null, nextTitle: 'บทที่ 1: ทักทาย แนะนำตัว' },
};

let activeTab = 'tones';
let toneChecks = {}; // { [tone]: { ok, svgPath, feedback, audioUrl } }
let activePitchTone = null;
let pitchProgress = 0;

// Active Speaking Dock state for Initials & Finals
let selectedInitial = PINYIN_INITIAL_GROUPS[0].items[0];
let selectedFinal = PINYIN_FINALS[0].items[0];
let dockListening = false;
let dockRecording = false;
let dockResult = null;
let dockAudioUrl = null;

// Checkpoint quizzes per step
let stepQuiz = null; // { stepId, title, questions, index, score, answered, finished, passScore }

// Step 4 Tone Pairs: listening quiz OR speaking quiz
let pairMode = 'table'; // 'table' | 'listenQuiz' | 'speakQuiz'
let speakPairState = null;

// Step 5 Contrast active card test
let contrastTest = null; // { id, mode: 'listen'|'speak', target: 'a'|'b', result, listening, spoken, score }
let contrastPassedIds = new Set();

function isStepDone(app, stepId) {
  return (app.state.progress.stage0Steps || []).includes(stepId);
}

function isStepUnlocked(app, stepId) {
  if (app.state.settings.freeExplore) return true;
  const idx = STAGE0_ORDER.indexOf(stepId);
  if (idx <= 0) return true;
  return isStepDone(app, STAGE0_ORDER[idx - 1]);
}

function markStepDone(app, stepId, toastMsg = '') {
  if (!app.state.progress.stage0Steps) app.state.progress.stage0Steps = [];
  if (!app.state.progress.stage0Steps.includes(stepId)) {
    app.state.progress.stage0Steps.push(stepId);
    recordActivity(app.state, 'pinyin', 1);
    saveState(app.state);
    if (toastMsg) app.toast(toastMsg);
  }
}

function switchTab(tab, container, app) {
  speechEngine.stopSpeaking();
  speechEngine.stopRecognition();
  dockListening = false;
  dockResult = null;
  stepQuiz = null;
  activeTab = tab;
  renderPinyinView(container, app);
  window.scrollTo(0, 0);
}

export function renderPinyinView(container, app) {
  const doneSteps = app.state.progress.stage0Steps || [];
  const doneCount = STAGE0_ORDER.filter((s) => doneSteps.includes(s)).length;
  const pct = Math.round((doneCount / STAGE0_ORDER.length) * 100);

  // If current tab is somehow locked (e.g., after reset), snap to first unlocked incomplete step
  if (!isStepUnlocked(app, activeTab)) {
    activeTab = STAGE0_ORDER.find((s) => !doneSteps.includes(s)) || 'tones';
  }

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
        <div>
          <h1>🎵 ด่าน 0: ฝึกฟัง-พูดพินอินและวรรณยุกต์ (ผ่านทีละขั้น)</h1>
          <p>ไม่ใช่แค่ฟังเฉยๆ — ทุกขั้นต้อง <strong>ลองออกเสียงจริงและผ่านด่านทดสอบสั้นๆ</strong> เพื่อปลดล็อกขั้นถัดไปจนพร้อมพูดบทสนทนาที่ 1!</p>
        </div>
        <label class="pill" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:6px 12px;">
          <input type="checkbox" id="toggle-free-explore-s0" ${app.state.settings.freeExplore ? 'checked' : ''} style="accent-color:var(--primary);" />
          <span>เปิดดูทุกขั้นอิสระ</span>
        </label>
      </div>
    </div>

    <div class="stage-progress-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:8px;">
        <strong style="font-size:14.5px;">ความคืบหน้าด่าน 0: ผ่านแล้ว ${doneCount} / 5 ขั้น</strong>
        <span class="pill ${doneCount === 5 ? 'pill-jade' : 'pill-primary'}">
          ${doneCount === 5 ? '✓ ผ่านด่าน 0 แล้ว! พร้อมลุยบทที่ 1' : `ขั้นปัจจุบัน: ${STEP_META[activeTab].label}`}
        </span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>

    <div class="tabs" id="pinyin-tabs" style="gap:6px;">
      ${STAGE0_ORDER.map((id) => {
        const done = isStepDone(app, id);
        const unlocked = isStepUnlocked(app, id);
        const icon = done ? '✓ ' : unlocked ? '' : '🔒 ';
        return `
          <button
            class="tab-btn ${activeTab === id ? 'active' : ''}"
            data-tab="${id}"
            ${!unlocked ? 'disabled title="ผ่านด่านทดสอบของขั้นก่อนหน้าเพื่อปลดล็อก"' : ''}
            style="padding:7px 12px; font-size:13.5px; ${!unlocked ? 'opacity:0.48; cursor:not-allowed;' : ''}"
          >${icon}${STEP_META[id].label}</button>
        `;
      }).join('')}
    </div>

    <div id="pinyin-body"></div>
  `;

  container.querySelector('#toggle-free-explore-s0')?.addEventListener('change', (e) => {
    app.state.settings.freeExplore = e.target.checked;
    saveState(app.state);
    renderPinyinView(container, app);
  });

  container.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      switchTab(btn.dataset.tab, container, app);
    });
  });

  const body = container.querySelector('#pinyin-body');
  if (activeTab === 'tones') renderTonesTab(body, container, app);
  else if (activeTab === 'initials') renderInitialsTab(body, container, app);
  else if (activeTab === 'finals') renderFinalsTab(body, container, app);
  else if (activeTab === 'pairs') renderTonePairsTab(body, container, app);
  else if (activeTab === 'contrast') renderContrastTab(body, container, app);
}

function renderNextStepBanner(stepId, isDone, requirementText, startQuizLabel = '') {
  const meta = STEP_META[stepId];
  if (isDone) {
    return `
      <div class="next-step-banner">
        <div>
          <strong style="color:var(--jade); font-size:16px;">🎉 ผ่าน${meta.label}เรียบร้อยแล้ว!</strong>
          <div style="font-size:13.5px; color:var(--ink-muted);">คุณปลดล็อกด่านถัดไปแล้ว กดไปต่อได้เลยครับ</div>
        </div>
        <button class="btn btn-jade" id="go-next-stage0">
          ${meta.next ? `ไปต่อ: ${meta.nextTitle} →` : '🚀 ผ่านด่าน 0 แล้ว! เริ่มบทสนทนาที่ 1 →'}
        </button>
      </div>
    `;
  }
  return `
    <div class="card" style="margin-top:24px; border:2px dashed #E5C7A8; background:#FFFDF9; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div>
        <strong style="font-size:15.5px;">🎯 ด่านทดสอบก่อนปลดล็อก "${meta.nextTitle}"</strong>
        <div style="font-size:13.5px; color:var(--ink-muted); margin-top:2px;">${requirementText}</div>
      </div>
      ${startQuizLabel ? `<button class="btn btn-primary" id="start-step-checkpoint">${startQuizLabel}</button>` : ''}
    </div>
  `;
}

function bindNextStepButton(body, container, app, stepId) {
  const meta = STEP_META[stepId];
  body.querySelector('#go-next-stage0')?.addEventListener('click', () => {
    if (meta.next) {
      switchTab(meta.next, container, app);
    } else {
      app.openLesson('daily-1', 'vocab');
    }
  });
}

// ============================================================
// STEP 1: 4 TONES + LIVE PITCH CONTOUR SPEAKING TRAINER
// ============================================================
function renderTonesTab(body, container, app) {
  if (stepQuiz && stepQuiz.stepId === 'tones') {
    renderGenericCheckpointQuiz(body, container, app, () => {
      markStepDone(app, 'tones', '🎉 ผ่านขั้นที่ 1 วรรณยุกต์ 4 เสียงแล้ว! ปลดล็อกขั้นที่ 2');
    });
    return;
  }

  const spokenOk = app.state.progress.tonesSpokenOk || [];
  const done = isStepDone(app, 'tones');

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px;">
      <strong>🗣️ วิธีฝึกขั้นที่ 1 (ฟัง + พูดออกเสียงจริงให้เห็นกราฟเสียงตัวเอง!)</strong>
      <p style="margin:5px 0 0; font-size:14px; color:var(--ink-muted);">
        1) กด <strong>🔊 ฟังคำพูด</strong> เพื่อจำเสียง → 2) กด <strong>🎤 พูดตาม (ดูกราฟเสียงจริง)</strong> แล้วพูดคำนั้นใส่ไมค์ ระบบจะวาด <strong>เส้นประสีเขียว (เสียงของคุณ)</strong> ทับลงบนกราฟเป้าหมายทันที!
        <br/>🎯 <strong>เกณฑ์ผ่านขั้นที่ 1:</strong> พูดให้กราฟผ่านอย่างน้อย <strong>2 เสียง</strong> (ผ่านแล้ว ${spokenOk.length}/4 เสียง) <em>หรือกดทำแบบทดสอบฟังแยก 4 เสียงด้านล่าง (กรณีไม่มีไมค์)</em>
      </p>
    </div>

    <div class="grid-2" style="margin-bottom:14px;">
      ${MANDARIN_TONES.slice(0, 4).map((t) => {
        const res = toneChecks[t.tone];
        const isRec = activePitchTone === t.tone;
        const passed = spokenOk.includes(t.tone);
        return `
          <div class="card" style="border-top: 4px solid ${t.color}; display:flex; flex-direction:column;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; min-height:44px;">
              <strong style="color:${t.color}; font-size:15px; line-height:1.35;">${t.name}</strong>
              <span class="pill ${passed ? 'pill-jade' : ''}">${passed ? '✓ พูดผ่านแล้ว' : `ระดับ ${t.chao}`}</span>
            </div>
            <svg viewBox="0 0 160 120" style="width:100%; height:102px; margin:8px 0; background:#FAF8F5; border-radius:8px;">
              <line x1="12" y1="26" x2="148" y2="26" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <line x1="12" y1="65" x2="148" y2="65" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <line x1="12" y1="106" x2="148" y2="106" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <text x="4" y="30" font-size="9" fill="#9A9186">5</text>
              <text x="4" y="69" font-size="9" fill="#9A9186">3</text>
              <text x="4" y="109" font-size="9" fill="#9A9186">1</text>
              <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-opacity="0.38" stroke-width="7" stroke-linecap="round" />
              <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-width="3" stroke-linecap="round" />
              ${res && res.svgPath ? `<path d="${res.svgPath}" fill="none" stroke="${res.ok ? '#15803D' : '#EA580C'}" stroke-width="4" stroke-dasharray="5 3" stroke-linecap="round" />` : ''}
            </svg>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
              <div>
                <span class="hanzi-md">${t.example.hanzi}</span>
                <span class="tone-${t.tone}" style="font-size:18px; margin-left:6px;">${t.example.pinyin}</span>
                <span style="font-size:13px; color:var(--ink-muted); margin-left:4px;">(${t.example.meaning})</span>
              </div>
            </div>
            <div style="font-size:13px; color:var(--ink-muted); margin-bottom:10px; flex:1;">${t.thaiCompare}</div>
            <div style="display:flex; gap:7px; flex-wrap:wrap;">
              <button class="speak-btn" data-speak="${t.example.hanzi}">🔊 ฟัง</button>
              <button class="speak-btn" data-contour="${t.tone}">〰️ ทำนอง</button>
              <button class="btn ${isRec ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" data-pitch-tone="${t.tone}" ${activePitchTone !== null ? 'disabled' : ''}>
                ${isRec ? `🎙️ พูด "${t.example.pinyin}" เลย! (${pitchProgress}%)` : `🎤 พูดตาม (วัดกราฟ)`}
              </button>
            </div>
            ${
              res
                ? `
              <div class="${res.ok ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:10px; font-size:13px;">
                ${res.ok ? '✓ ' : '💡 '}${res.feedback}
                ${res.audioUrl ? `<div style="margin-top:6px;"><audio controls src="${res.audioUrl}" style="height:30px; width:100%;"></audio></div>` : ''}
              </div>
            `
                : ''
            }
          </div>
        `;
      }).join('')}
    </div>

    ${(() => {
      const t = MANDARIN_TONES[4];
      return `
        <div class="card neutral-tone-card" style="border-left: 4px solid ${t.color}; margin-bottom:22px;">
          <div style="flex:1; min-width:240px;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <strong style="color:${t.color}; font-size:15.5px;">${t.name}</strong>
              <span class="pill">ไม่มีเครื่องหมายวรรณยุกต์</span>
            </div>
            <div style="font-size:13.5px; color:var(--ink-muted);">${t.thaiCompare}</div>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="hanzi-md">${t.example.hanzi}</span>
            <span class="tone-0" style="font-size:17px;">${t.example.pinyin} (${t.example.meaning})</span>
            <button class="speak-btn" data-speak="${t.example.hanzi}">🔊 ฟังคำพูด</button>
            <button class="speak-btn" data-contour="0">〰️ ฟังเสียงสั้น</button>
          </div>
        </div>
      `;
    })()}

    <div class="section-title">⚡ กฎการผันเสียงสำคัญ 3 ข้อ (Tone Sandhi)</div>
    <div class="grid-3">
      ${TONE_SANDHI_RULES.map((rule) => `
        <div class="card" style="display:flex; flex-direction:column;">
          <div class="pill pill-primary pill-wrap" style="margin-bottom:8px; width:fit-content;">${rule.formula}</div>
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">${rule.title}</div>
          <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 12px; flex:1;">${rule.detail}</p>
          <div>
            ${rule.examples.map((ex) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; background:var(--surface-soft); border-radius:8px; margin-bottom:6px;">
                <div style="min-width:0;">
                  <div><strong style="font-size:17px;">${ex.hanzi}</strong> <span style="font-size:12px; color:var(--ink-muted);">(${ex.meaning})</span></div>
                  <div style="font-size:12.5px; color:var(--ink-muted);">${ex.written} → <strong style="color:var(--ink);">${ex.spoken}</strong></div>
                </div>
                <button class="speak-btn" data-speak="${ex.hanzi}" style="align-self:center;">🔊</button>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>

    ${renderNextStepBanner(
      'tones',
      done,
      `ลองกด "🎤 พูดตาม (วัดกราฟ)" ให้ผ่านอย่างน้อย 2 เสียง (ตอนนี้ผ่าน ${spokenOk.length}/4) หรือทำแบบทดสอบฟังแยกเสียง 4 ข้อเพื่อปลดล็อกขั้นที่ 2`,
      '🎧 ทำแบบทดสอบฟัง 4 เสียง (กรณีไม่มีไมค์)'
    )}
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.speak(btn.dataset.speak);
      recordActivity(app.state, 'pinyin', 1);
    });
  });

  body.querySelectorAll('[data-contour]').forEach((btn) => {
    btn.addEventListener('click', () => playToneContour(Number(btn.dataset.contour)));
  });

  body.querySelectorAll('[data-pitch-tone]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const tone = Number(btn.dataset.pitchTone);
      activePitchTone = tone;
      pitchProgress = 0;
      renderTonesTab(body, container, app);
      try {
        const res = await recordAndAnalyzeTone(tone, 1700, (p) => {
          pitchProgress = p;
          const activeBtn = body.querySelector(`[data-pitch-tone="${tone}"]`);
          const tObj = MANDARIN_TONES.find((x) => x.tone === tone);
          if (activeBtn && tObj) activeBtn.textContent = `🎙️ พูด "${tObj.example.pinyin}" เลย! (${p}%)`;
        });
        toneChecks[tone] = res;
        activePitchTone = null;
        playFeedbackChime(res.ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1);
        if (res.ok) {
          if (!app.state.progress.tonesSpokenOk) app.state.progress.tonesSpokenOk = [];
          if (!app.state.progress.tonesSpokenOk.includes(tone)) {
            app.state.progress.tonesSpokenOk.push(tone);
          }
          if (app.state.progress.tonesSpokenOk.length >= 2) {
            markStepDone(app, 'tones', '🎉 ยอดเยี่ยม! คุณพูดผ่านวรรณยุกต์แล้ว ปลดล็อกขั้นที่ 2 พยัญชนะ!');
          } else {
            saveState(app.state);
          }
        }
        renderPinyinView(container, app);
      } catch (err) {
        activePitchTone = null;
        app.toast(err.message || 'ไม่สามารถเปิดไมโครโฟนได้ ลองใช้แบบทดสอบฟังด้านล่างแทนครับ');
        renderTonesTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const qs = MANDARIN_TONES.slice(0, 4)
      .sort(() => Math.random() - 0.5)
      .map((t) => ({
        speakText: t.example.hanzi,
        prompt: `ฟังเสียงคำนี้ (${t.example.hanzi} · ${t.example.meaning}) แล้วเลือกวรรณยุกต์ที่ได้ยิน`,
        answer: `เสียงที่ ${t.tone}`,
        choices: ['เสียงที่ 1', 'เสียงที่ 2', 'เสียงที่ 3', 'เสียงที่ 4'],
        explain: `${t.example.hanzi} (${t.example.pinyin}) = ${t.name}`,
      }));
    stepQuiz = { stepId: 'tones', title: 'แบบทดสอบผ่านขั้นที่ 1: แยกวรรณยุกต์ 4 เสียง', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 3 };
    renderTonesTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'tones');
}

// ============================================================
// STEP 2: 23 INITIALS + ACTIVE SPEAKING DOCK + CHECKPOINT QUIZ
// ============================================================
function renderInitialsTab(body, container, app) {
  if (stepQuiz && stepQuiz.stepId === 'initials') {
    renderGenericCheckpointQuiz(body, container, app, () => {
      markStepDone(app, 'initials', '🎉 ผ่านขั้นที่ 2 พยัญชนะแล้ว! ปลดล็อกขั้นที่ 3 สระ');
    });
    return;
  }

  const sel = selectedInitial;
  const done = isStepDone(app, 'initials');

  body.innerHTML = `
    ${renderSpeakingDock(app, {
      badge: `กำลังฝึกพยัญชนะ: ${sel.sym}`,
      headline: `${sel.sym} ≈ ${sel.thai}`,
      tip: sel.note,
      word: sel.speakWord,
      pinyin: sel.speakPinyin,
      meaning: sel.speakMeaning,
    })}

    <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 14px;">👇 กดเลือกพยัญชนะด้านล่างทีละตัวเพื่อฟังเสียงและนำขึ้นไปฝึกออกเสียงบนแท่นด้านบน:</p>

    ${PINYIN_INITIAL_GROUPS.map((group) => `
      <div style="margin-bottom:22px;">
        <div class="section-title" style="margin-top:0;">${group.title}</div>
        <div class="card-soft" style="margin-bottom:10px; padding:10px 14px; font-size:13.5px;">💡 ${group.tip}</div>
        <div class="grid-4">
          ${group.items.map((item) => `
            <div class="pinyin-tile ${sel.sym === item.sym ? 'active-tile' : ''}" data-pick-initial="${item.sym}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="pinyin-sym">${item.sym}</span>
                <span style="font-size:20px; font-weight:700;">${item.sample}</span>
              </div>
              <div style="font-size:13px; font-weight:600; margin-top:4px;">≈ ${item.thai}</div>
              <div style="font-size:12.5px; color:var(--ink-muted); margin-top:2px;">
                คำฝึก: ${item.speakWord} (${formatTonePinyinHTML(item.speakPinyin, app.state.settings.toneColors)})
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    ${renderNextStepBanner(
      'initials',
      done,
      'ฝึกออกเสียงกลุ่มพยัญชนะที่คนไทยออกผิดบ่อย (b/p, d/t, j/q/x, zh/ch/sh) ด้านบน แล้วทำแบบทดสอบ 4 ข้อ (ผ่าน 3/4) เพื่อปลดล็อกขั้นที่ 3',
      '🎯 เริ่มทดสอบผ่านขั้นที่ 2 (4 ข้อ)'
    )}
  `;

  bindSpeakingDock(body, container, app, sel.speakWord);

  const allInitials = PINYIN_INITIAL_GROUPS.flatMap((g) => g.items);
  body.querySelectorAll('[data-pick-initial]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const found = allInitials.find((i) => i.sym === tile.dataset.pickInitial);
      if (found) {
        selectedInitial = found;
        dockResult = null;
        dockAudioUrl = null;
        app.speak(found.speakWord);
        recordActivity(app.state, 'pinyin', 1);
        renderInitialsTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const qs = [
      { speakText: '爸爸', prompt: 'ฟังคำนี้แล้วเลือกพยัญชนะต้นที่ได้ยิน ("ป" ไม่พ่นลม หรือ "พ" พ่นลม?)', answer: 'b (ป ไม่พ่นลม)', choices: ['b (ป ไม่พ่นลม)', 'p (พ พ่นลม)', 'd (ต ไม่พ่นลม)', 't (ท พ่นลม)'], explain: '爸爸 (bàba = พ่อ) ใช้ b ออกเสียง "ป" ไม่พ่นลม' },
      { speakText: '中国', prompt: 'ฟังคำว่า "ประเทศจีน" พยางค์แรกคือเสียงไหน?', answer: 'zh (ม้วนลิ้น)', choices: ['zh (ม้วนลิ้น)', 'z (ไม่ม้วนลิ้น)', 'j (ยิ้ม)', 'ch (พ่นลม)'], explain: '中国 (zhōngguó) ขึ้นต้นด้วย zh ม้วนลิ้นไม่พ่นลม' },
      { speakText: '谢谢', prompt: 'ฟังคำว่า "ขอบคุณ" ขึ้นต้นด้วยพยัญชนะตัวใด?', answer: 'x (ยิ้ม ซ/ช)', choices: ['x (ยิ้ม ซ/ช)', 'sh (ม้วนลิ้น)', 's (ไม่ม้วนลิ้น)', 'q (พ่นลม)'], explain: '谢谢 (xièxie) ใช้ x ฉีกยิ้มเล็กน้อย' },
      { speakText: '吃饭', prompt: 'ฟังคำว่า "กินข้าว" พยางค์แรกม้วนลิ้นพ่นลมคือตัวใด?', answer: 'ch (ม้วนลิ้น พ่นลม)', choices: ['ch (ม้วนลิ้น พ่นลม)', 'zh (ม้วนลิ้น ไม่พ่นลม)', 'q (ยิ้ม พ่นลม)', 'c (ไม่ม้วนลิ้น)'], explain: '吃饭 (chīfàn) ใช้ ch ม้วนลิ้นพ่นลมแรง' },
    ];
    stepQuiz = { stepId: 'initials', title: 'แบบทดสอบผ่านขั้นที่ 2: พยัญชนะสำคัญ', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 3 };
    renderInitialsTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'initials');
}

// ============================================================
// STEP 3: FINALS + ACTIVE SPEAKING DOCK + CHECKPOINT QUIZ
// ============================================================
function renderFinalsTab(body, container, app) {
  if (stepQuiz && stepQuiz.stepId === 'finals') {
    renderGenericCheckpointQuiz(body, container, app, () => {
      markStepDone(app, 'finals', '🎉 ผ่านขั้นที่ 3 สระแล้ว! ปลดล็อกขั้นที่ 4 คู่เสียงวรรณยุกต์');
    });
    return;
  }

  const sel = selectedFinal;
  const done = isStepDone(app, 'finals');

  body.innerHTML = `
    ${renderSpeakingDock(app, {
      badge: `กำลังฝึกสระ: ${sel.sym}`,
      headline: `${sel.sym} ≈ ${sel.thai}`,
      tip: sel.tip,
      word: sel.speakWord,
      pinyin: sel.speakPinyin,
      meaning: sel.speakMeaning,
    })}

    <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 14px;">👇 กดเลือกสระด้านล่าง (โดยเฉพาะ <code>e</code>, <code>ü</code>, <code>an/ang</code>) แล้วฝึกพูดตามบนแท่นด้านบน:</p>

    ${PINYIN_FINALS.map((g) => `
      <div style="margin-bottom:22px;">
        <div class="section-title" style="margin-top:0;">${g.group}</div>
        <div class="grid-3">
          ${g.items.map((item) => `
            <div class="pinyin-tile ${sel.sym === item.sym ? 'active-tile' : ''}" data-pick-final="${item.sym}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="pinyin-sym">${item.sym}</span>
                <span style="font-size:20px; font-weight:700;">${item.speakWord}</span>
              </div>
              <div style="font-size:13.5px; font-weight:600; margin-top:4px; color:var(--amber);">ออกเสียง ≈ ${item.thai}</div>
              <div class="cue-line">${item.tip}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    ${renderNextStepBanner(
      'finals',
      done,
      'ฝึกขยับรูปปากออกเสียงสระสำคัญ (e = เออ, ü = อวี, an vs ang) แล้วทำแบบทดสอบ 4 ข้อ (ผ่าน 3/4) เพื่อปลดล็อกขั้นที่ 4',
      '🎯 เริ่มทดสอบผ่านขั้นที่ 3 (4 ข้อ)'
    )}
  `;

  bindSpeakingDock(body, container, app, sel.speakWord);

  const allFinals = PINYIN_FINALS.flatMap((g) => g.items);
  body.querySelectorAll('[data-pick-final]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const found = allFinals.find((i) => i.sym === tile.dataset.pickFinal);
      if (found) {
        selectedFinal = found;
        dockResult = null;
        dockAudioUrl = null;
        app.speak(found.speakWord);
        recordActivity(app.state, 'pinyin', 1);
        renderFinalsTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const qs = [
      { speakText: '旅游', prompt: 'ฟังคำว่า "ท่องเที่ยว" (lǚyóu) เสียงสระพยางค์แรกคือเสียงใด?', answer: 'ü (ปากจู๋พูด อี)', choices: ['ü (ปากจู๋พูด อี)', 'u (อู ธรรมดา)', 'i (อี ธรรมดา)', 'e (เออ)'], explain: '旅游 (lǚyóu) ใช้เสียง ü ห่อปากจู๋แล้วเปล่งเสียง อี' },
      { speakText: '帮忙', prompt: 'ฟังคำว่า "ช่วยเหลือ" (bāngmáng) ลงท้ายด้วยตัวสะกดอะไร?', answer: 'ang (สะกด ง ก้องจมูก)', choices: ['ang (สะกด ง ก้องจมูก)', 'an (สะกด น)', 'en (เอิน)', 'ao (เอา)'], explain: '帮忙 (bāngmáng) ลงท้ายด้วย ang ทั้งสองพยางค์' },
      { speakText: '可以', prompt: 'ฟังคำว่า "ได้/สามารถ" (kěyǐ) พยางค์แรกสระ e ออกเสียงคล้ายอะไร?', answer: 'เออ (ไม่ใช่ เอ)', choices: ['เออ (ไม่ใช่ เอ)', 'เอ ตรงๆ', 'อา', 'โอ'], explain: 'สระ e เดี่ยวในพินอินออกเสียง "เออ" เสมอ (เข๋ออี่)' },
      { speakText: '学习', prompt: 'เห็นพินอิน "xué" ทำไมเขียนเป็น u แต่ต้องออกเสียง ü?', answer: 'หลัง j/q/x/y ตัดจุดสองจุดของ ü ออก', choices: ['หลัง j/q/x/y ตัดจุดสองจุดของ ü ออก', 'เพราะเป็นคำยืมภาษาอังกฤษ', 'ออกเสียง อู ปกติ', 'เป็นเสียงเบา'], explain: 'j/q/x ไม่เคยผสมกับ u ธรรมดา เห็น ju/qu/xu คือเสียง ü เสมอ!' },
    ];
    stepQuiz = { stepId: 'finals', title: 'แบบทดสอบผ่านขั้นที่ 3: สระและกฎพินอิน', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 3 };
    renderFinalsTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'finals');
}

// Shared Active Speaking Dock for Step 2 & Step 3
function renderSpeakingDock(app, { badge, headline, tip, word, pinyin, meaning }) {
  const canASR = speechEngine.supportsRecognition();
  return `
    <div class="speaking-dock">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
        <div style="flex:1; min-width:240px;">
          <span class="pill pill-primary">${badge}</span>
          <div style="font-size:18px; font-weight:700; margin-top:6px;">${headline}</div>
          <div style="font-size:13.5px; color:var(--ink-muted); margin-top:2px;">💡 วิธีวางปาก/ลิ้น: ${tip}</div>
        </div>
        <div class="card" style="padding:12px 16px; min-width:250px; background:#fff;">
          <div style="font-size:12px; color:var(--ink-muted);">คำฝึกออกเสียงจริง (2 พยางค์):</div>
          <div style="display:flex; align-items:baseline; gap:10px; margin-top:2px;">
            <span class="hanzi-md">${word}</span>
            <span>${formatTonePinyinHTML(pinyin, app.state.settings.toneColors)}</span>
            <span style="font-size:13px; color:var(--ink-muted);">(${meaning})</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button class="speak-btn" id="dock-listen-btn">🔊 ฟังต้นฉบับ</button>
            ${
              canASR
                ? `<button class="btn ${dockListening ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" id="dock-asr-btn">
                    ${dockListening ? '🎧 กำลังฟัง... พูดเลย!' : '🎤 พูดให้ระบบตรวจ'}
                  </button>`
                : ''
            }
            <button class="btn ${dockRecording ? 'btn-primary pulse-recording' : 'btn-outline'} btn-sm" id="dock-rec-btn">
              ${dockRecording ? '⏹ หยุดอัด' : '🔴 อัดเสียงเทียบ'}
            </button>
          </div>
        </div>
      </div>
      ${
        dockResult
          ? `<div class="${dockResult.ok ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:12px; font-size:13.5px;">${dockResult.text}</div>`
          : ''
      }
      ${
        dockAudioUrl
          ? `<div class="speech-box" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px;">
              <span style="font-size:13px; font-weight:600;">ฟังเสียงที่คุณอัดไว้เทียบกับต้นฉบับ:</span>
              <audio controls src="${dockAudioUrl}" style="height:32px;"></audio>
            </div>`
          : ''
      }
    </div>
  `;
}

function bindSpeakingDock(body, container, app, targetWord) {
  body.querySelector('#dock-listen-btn')?.addEventListener('click', () => app.speak(targetWord));

  body.querySelector('#dock-asr-btn')?.addEventListener('click', () => {
    if (dockListening) {
      speechEngine.stopRecognition();
      dockListening = false;
      renderPinyinView(container, app);
      return;
    }
    dockListening = true;
    dockResult = null;
    renderPinyinView(container, app);
    speechEngine.startRecognition({
      onResult: (spoken, alts) => {
        let best = { spoken, score: scoreChineseSpeech(targetWord, spoken) };
        for (const a of alts) {
          const s = scoreChineseSpeech(targetWord, a);
          if (s > best.score) best = { spoken: a, score: s };
        }
        dockListening = false;
        const ok = best.score >= 50;
        dockResult = {
          ok,
          text: ok
            ? `✓ ชัดเจนมาก! ระบบได้ยินว่า "${best.spoken}" (ตรง ${best.score}%) — ฝึกตัวต่อไปได้เลยครับ`
            : `ระบบได้ยินว่า "${best.spoken}" (ตรง ${best.score}%) ลองกดฟังต้นฉบับแล้วเน้นตำแหน่งลิ้นใหม่อีกทีนะครับ`,
        };
        playFeedbackChime(ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1);
        renderPinyinView(container, app);
      },
      onError: (msg) => {
        dockListening = false;
        dockResult = { ok: false, text: msg };
        renderPinyinView(container, app);
      },
      onEnd: () => {
        if (dockListening) {
          dockListening = false;
          renderPinyinView(container, app);
        }
      },
    });
  });

  body.querySelector('#dock-rec-btn')?.addEventListener('click', async () => {
    if (dockRecording) {
      dockAudioUrl = await speechEngine.stopRecording();
      dockRecording = false;
      app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
      recordActivity(app.state, 'speaking', 1);
      renderPinyinView(container, app);
    } else {
      try {
        await speechEngine.startRecording();
        dockRecording = true;
        renderPinyinView(container, app);
      } catch (err) {
        app.toast(err.message || 'ไม่สามารถเปิดไมโครโฟนได้');
      }
    }
  });
}

// ============================================================
// STEP 4: TONE PAIRS — BOTH LISTENING QUIZ & SPEAKING CHALLENGE
// ============================================================
function startTonePairListenQuiz() {
  const pool = TONE_PAIRS.filter((x) => x.pair !== '3+3')
    .sort(() => Math.random() - 0.5)
    .slice(0, 8);
  const qs = pool.map((q) => {
    const distractors = TONE_PAIRS.filter((x) => x.pair !== q.pair && x.pair !== '3+3')
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((x) => `เสียง ${x.pair}`);
    return {
      speakText: q.hanzi,
      prompt: `ฟังคำนี้ (${q.meaning}) แล้วเลือกคู่เสียงวรรณยุกต์ที่ได้ยิน`,
      answer: `เสียง ${q.pair}`,
      choices: [`เสียง ${q.pair}`, ...distractors].sort(() => Math.random() - 0.5),
      explain: `${q.hanzi} (${q.pinyin}) = คู่เสียง ${q.pair} · ${q.note}`,
    };
  });
  stepQuiz = {
    stepId: 'pairs',
    title: 'โหมดฝึกหู: ทดสอบฟัง 8 คู่เสียงวรรณยุกต์ (ผ่าน 6/8)',
    questions: qs,
    index: 0,
    score: 0,
    answered: null,
    finished: false,
    passScore: 6,
  };
  pairMode = 'listenQuiz';
}

function startTonePairSpeakQuiz() {
  const pool = TONE_PAIRS.slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);
  speakPairState = {
    items: pool,
    index: 0,
    passed: 0,
    listening: false,
    lastResult: null,
    finished: false,
  };
  pairMode = 'speakQuiz';
}

function renderTonePairsTab(body, container, app) {
  if (pairMode === 'listenQuiz' && stepQuiz && stepQuiz.stepId === 'pairs') {
    renderGenericCheckpointQuiz(body, container, app, (pct) => {
      if (pct > (app.state.progress.toneQuizBest || 0)) app.state.progress.toneQuizBest = pct;
      app.state.progress.toneQuizCount = (app.state.progress.toneQuizCount || 0) + 1;
      markStepDone(app, 'pairs', '🎉 ผ่านขั้นที่ 4 คู่เสียงวรรณยุกต์แล้ว! ปลดล็อกขั้นที่ 5');
    }, () => {
      pairMode = 'table';
      stepQuiz = null;
      renderPinyinView(container, app);
    });
    return;
  }

  if (pairMode === 'speakQuiz' && speakPairState) {
    renderTonePairSpeakQuiz(body, container, app);
    return;
  }

  const done = isStepDone(app, 'pairs');

  body.innerHTML = `
    <div class="card" style="margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
      <div style="flex:1; min-width:260px;">
        <strong style="font-size:17px;">🏆 ฝึก 20 คู่เสียงวรรณยุกต์ (เลือกทดสอบได้ทั้ง "ฝึกหู" และ "ฝึกปากพูดจริง")</strong>
        <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">
          ผ่านอย่างใดอย่างหนึ่ง (ทดสอบฟัง ≥ 6/8 หรือ พูดออกเสียงชัด ≥ 4/6) เพื่อปลดล็อกขั้นที่ 5! (คะแนนสูงสุดฝึกหู: <strong>${app.state.progress.toneQuizBest || 0}%</strong>)
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="start-pair-speak">🎤 ทดสอบพูดออกเสียง (6 คำ)</button>
        <button class="btn btn-outline" id="start-pair-listen">🎧 ทดสอบฟังแยกเสียง (8 ข้อ)</button>
      </div>
    </div>

    <div class="section-title" style="margin-top:0;">ตาราง 20 คู่เสียงวรรณยุกต์มาตรฐาน (กดเพื่อฟังและพูดตามก่อนสอบ)</div>
    <div class="grid-4">
      ${TONE_PAIRS.map((tp) => `
        <div class="pinyin-tile" data-speak="${tp.hanzi}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="pill pill-indigo">คู่ ${tp.pair}</span>
            <span>🔊</span>
          </div>
          <div class="hanzi-md" style="margin-top:6px;">${tp.hanzi}</div>
          <div class="pinyin-line">${formatTonePinyinHTML(tp.pinyin, app.state.settings.toneColors)}</div>
          <div style="font-size:13.5px; margin-top:2px;">${tp.meaning}</div>
          <div class="cue-line">${tp.note}</div>
        </div>
      `).join('')}
    </div>

    ${renderNextStepBanner(
      'pairs',
      done,
      'เลือกทดสอบ "🎤 ทดสอบพูดออกเสียง (ผ่าน 4/6)" หรือ "🎧 ทดสอบฟังแยกเสียง (ผ่าน 6/8)" ด้านบนเพื่อปลดล็อกขั้นที่ 5'
    )}
  `;

  body.querySelector('#start-pair-speak').addEventListener('click', () => {
    startTonePairSpeakQuiz();
    renderTonePairsTab(body, container, app);
  });

  body.querySelector('#start-pair-listen').addEventListener('click', () => {
    startTonePairListenQuiz();
    renderTonePairsTab(body, container, app);
    app.speak(stepQuiz.questions[0].speakText);
  });

  body.querySelectorAll('[data-speak]').forEach((el) => {
    el.addEventListener('click', () => app.speak(el.dataset.speak));
  });

  bindNextStepButton(body, container, app, 'pairs');
}

function renderTonePairSpeakQuiz(body, container, app) {
  const st = speakPairState;
  if (st.finished) {
    const passed = st.passed >= 4;
    if (passed) {
      markStepDone(app, 'pairs', '🎉 พูดผ่านขั้นที่ 4 คู่เสียงวรรณยุกต์แล้ว! ปลดล็อกขั้นที่ 5');
    }
    body.innerHTML = `
      <div class="srs-card">
        <div style="font-size:44px;">${passed ? '🎉' : '💪'}</div>
        <h2 style="margin:8px 0;">พูดชัดเจนผ่านเกณฑ์ ${st.passed} / ${st.items.length} คำ</h2>
        <p style="color:var(--ink-muted);">
          ${passed ? 'ยอดเยี่ยมมาก! ระบบรู้จำเสียงภาษาจีนฟังคุณออกชัดเจน ปลดล็อกขั้นที่ 5 แล้วครับ' : 'เกือบผ่านแล้ว! ลองฟังตารางคู่เสียงแล้วฝึกพูดใหม่อีกรอบ (เกณฑ์ผ่าน 4/6 คำ)'}
        </p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:16px;">
          ${passed ? '<button class="btn btn-jade" id="speak-go-next">ไปขั้นที่ 5: แยกเสียงสับสน →</button>' : ''}
          <button class="btn btn-primary" id="speak-retry">ฝึกพูดรอบใหม่</button>
          <button class="btn btn-outline" id="speak-back">กลับไปตารางคู่เสียง</button>
        </div>
      </div>
    `;
    body.querySelector('#speak-go-next')?.addEventListener('click', () => {
      pairMode = 'table';
      switchTab('contrast', container, app);
    });
    body.querySelector('#speak-retry').addEventListener('click', () => {
      startTonePairSpeakQuiz();
      renderTonePairSpeakQuiz(body, container, app);
    });
    body.querySelector('#speak-back').addEventListener('click', () => {
      pairMode = 'table';
      renderPinyinView(container, app);
    });
    return;
  }

  const item = st.items[st.index];
  const canASR = speechEngine.supportsRecognition();

  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span class="pill">คำที่ ${st.index + 1} / ${st.items.length}</span>
        <span class="pill pill-jade">พูดผ่านแล้ว ${st.passed} คำ (เกณฑ์ 4/6)</span>
      </div>
      <span class="pill pill-indigo">คู่เสียง ${item.pair} · ${item.note}</span>
      <div class="hanzi-lg" style="margin:12px 0 4px;">${item.hanzi}</div>
      <div class="pinyin-line" style="font-size:20px;">${formatTonePinyinHTML(item.pinyin, app.state.settings.toneColors)}</div>
      <div style="font-size:15px; color:var(--ink-muted); margin-bottom:16px;">${item.meaning}</div>

      <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-outline" id="sp-listen">🔊 ฟังต้นฉบับก่อน</button>
        ${
          canASR
            ? `<button class="btn ${st.listening ? 'btn-primary pulse-recording' : 'btn-primary'}" id="sp-mic">
                ${st.listening ? '🎧 กำลังฟัง... พูดเลย!' : '🎤 กดแล้วพูดคำนี้ใส่ไมค์'}
              </button>`
            : `<div class="feedback-warn">เบราว์เซอร์นี้ไม่รองรับ Speech Recognition — แนะนำใช้ Chrome/Edge หรือสลับไปโหมดฝึกหูครับ</div>`
        }
      </div>

      ${
        st.lastResult
          ? `
        <div class="${st.lastResult.ok ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:16px; font-size:14px;">
          ${st.lastResult.text}
        </div>
        <button class="btn btn-jade" id="sp-next" style="margin-top:14px;">
          ${st.index + 1 < st.items.length ? 'คำถัดไป →' : 'สรุปผลฝึกพูด'}
        </button>
      `
          : `<div style="margin-top:14px;"><button class="btn btn-outline btn-sm" id="sp-skip">ข้ามคำนี้ →</button></div>`
      }
      <div style="margin-top:14px;"><button class="btn btn-outline btn-sm" id="sp-exit">← กลับไปตารางคู่เสียง</button></div>
    </div>
  `;

  body.querySelector('#sp-listen').addEventListener('click', () => app.speak(item.hanzi));
  body.querySelector('#sp-exit').addEventListener('click', () => {
    speechEngine.stopRecognition();
    pairMode = 'table';
    renderPinyinView(container, app);
  });
  body.querySelector('#sp-skip')?.addEventListener('click', () => {
    st.index++;
    st.lastResult = null;
    if (st.index >= st.items.length) st.finished = true;
    renderTonePairSpeakQuiz(body, container, app);
  });
  body.querySelector('#sp-next')?.addEventListener('click', () => {
    st.index++;
    st.lastResult = null;
    if (st.index >= st.items.length) st.finished = true;
    renderTonePairSpeakQuiz(body, container, app);
  });

  body.querySelector('#sp-mic')?.addEventListener('click', () => {
    if (st.listening) {
      speechEngine.stopRecognition();
      st.listening = false;
      renderTonePairSpeakQuiz(body, container, app);
      return;
    }
    st.listening = true;
    renderTonePairSpeakQuiz(body, container, app);
    speechEngine.startRecognition({
      onResult: (spoken, alts) => {
        let best = { spoken, score: scoreChineseSpeech(item.hanzi, spoken) };
        for (const a of alts) {
          const s = scoreChineseSpeech(item.hanzi, a);
          if (s > best.score) best = { spoken: a, score: s };
        }
        st.listening = false;
        const ok = best.score >= 50;
        if (ok && !st.lastResult?.counted) {
          st.passed++;
        }
        st.lastResult = {
          ok,
          counted: ok,
          text: ok
            ? `✓ ชัดเจน! ระบบได้ยินว่า "${best.spoken}" (ตรง ${best.score}%)`
            : `ระบบได้ยินว่า "${best.spoken}" (ตรง ${best.score}%) — ลองฟังเสียงต้นฉบับแล้วพูดซ้ำอีกที หรือกดไปคำถัดไป`,
        };
        playFeedbackChime(ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1);
        renderTonePairSpeakQuiz(body, container, app);
      },
      onError: (msg) => {
        st.listening = false;
        st.lastResult = { ok: false, text: msg };
        renderTonePairSpeakQuiz(body, container, app);
      },
      onEnd: () => {
        if (st.listening) {
          st.listening = false;
          renderTonePairSpeakQuiz(body, container, app);
        }
      },
    });
  });
}

// ============================================================
// STEP 5: CONTRAST DRILLS — LISTEN + SPEAK TO UNLOCK LESSON 1
// ============================================================
function renderContrastTab(body, container, app) {
  const done = isStepDone(app, 'contrast');
  const passedCount = contrastPassedIds.size;
  const canASR = speechEngine.supportsRecognition();

  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px;">
      <strong>🎯 ด่านสุดท้ายของด่าน 0: แยกเสียงสับสน (ทั้งฟังและพูดให้ชัด!)</strong>
      <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">
        ทดสอบผ่านอย่างน้อย <strong>3 คู่</strong> (เลือกได้ทั้ง <strong>🎲 ฟังทายเสียง</strong> หรือ <strong>🎤 พูดให้ระบบแยกออก</strong>) เพื่อผ่านด่าน 0 สมบูรณ์และปลดล็อกบทสนทนาที่ 1! (ตอนนี้ผ่านแล้ว <strong>${passedCount}/3 คู่</strong>)
      </p>
    </div>

    <div class="grid-2 grid-align-start">
      ${CONTRAST_DRILLS.map((d) => {
        const activeTest = contrastTest && contrastTest.id === d.id ? contrastTest : null;
        const passed = contrastPassedIds.has(d.id);
        return `
          <div class="card" style="${passed ? 'border-color:#86EFAC;' : ''}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
              <strong style="font-size:14.5px; line-height:1.35;">${passed ? '✓ ' : ''}${d.title}</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-soft btn-sm" data-listen-contrast="${d.id}">🎲 ฟังทายเสียง</button>
                ${canASR ? `<button class="btn btn-outline btn-sm" data-speak-contrast="${d.id}">🎤 พูดทดสอบ</button>` : ''}
              </div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="pinyin-tile" data-speak="${d.a.speakWord}" style="text-align:center;">
                <div class="hanzi-md">${d.a.speakWord}</div>
                <div class="pinyin-line">${formatTonePinyinHTML(d.a.speakPinyin, app.state.settings.toneColors)}</div>
                <div style="font-size:12.5px; color:var(--ink-muted);">${d.a.speakMeaning}</div>
              </div>
              <div class="pinyin-tile" data-speak="${d.b.speakWord}" style="text-align:center;">
                <div class="hanzi-md">${d.b.speakWord}</div>
                <div class="pinyin-line">${formatTonePinyinHTML(d.b.speakPinyin, app.state.settings.toneColors)}</div>
                <div style="font-size:12.5px; color:var(--ink-muted);">${d.b.speakMeaning}</div>
              </div>
            </div>
            <div class="cue-line" style="margin-top:10px;">💡 ${d.tip}</div>
            ${
              activeTest && activeTest.mode === 'listen'
                ? `
              <div class="speech-box">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                  <button class="speak-btn" data-replay-contrast="${d.id}">🔊 ฟังเสียงปริศนาอีกครั้ง</button>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" data-guess-contrast="a">ตอบ ${d.a.speakWord}</button>
                    <button class="btn btn-outline btn-sm" data-guess-contrast="b">ตอบ ${d.b.speakWord}</button>
                  </div>
                </div>
                ${
                  activeTest.result
                    ? `<div class="${activeTest.result === 'ok' ? 'feedback-ok' : 'feedback-err'}" style="margin-top:8px; font-size:13px;">
                        ${activeTest.result === 'ok' ? '✓ ถูกต้อง! แยกเสียงได้แม่นมาก' : `✗ คำที่พูดคือ ${d[activeTest.target].speakWord} (${d[activeTest.target].speakPinyin}) ลองฟังเทียบอีกทีครับ`}
                      </div>`
                    : ''
                }
              </div>
            `
                : ''
            }
            ${
              activeTest && activeTest.mode === 'speak'
                ? `
              <div class="speech-box">
                <div style="font-size:13.5px; margin-bottom:8px;">
                  ลองพูดคำนี้ให้ชัด: <strong>${d[activeTest.target].speakWord}</strong> (${d[activeTest.target].speakPinyin} · ${d[activeTest.target].speakMeaning})
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button class="speak-btn" data-speak="${d[activeTest.target].speakWord}">🔊 ฟังตัวอย่าง</button>
                  <button class="btn ${activeTest.listening ? 'btn-primary pulse-recording' : 'btn-primary'} btn-sm" data-run-speak-contrast="${d.id}">
                    ${activeTest.listening ? '🎧 กำลังฟัง... พูดเลย!' : '🎤 กดพูดใส่ไมค์'}
                  </button>
                </div>
                ${
                  activeTest.result
                    ? `<div class="${activeTest.result === 'ok' ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:8px; font-size:13px;">
                        ${activeTest.error || (activeTest.result === 'ok' ? `✓ ชัดเจน! ระบบได้ยิน "${activeTest.spoken}" (${activeTest.score}%)` : `ระบบได้ยิน "${activeTest.spoken}" (${activeTest.score}%) ลองเน้นตำแหน่งลิ้นแล้วพูดใหม่อีกครั้งครับ`)}
                      </div>`
                    : ''
                }
              </div>
            `
                : ''
            }
          </div>
        `;
      }).join('')}
    </div>

    ${renderNextStepBanner(
      'contrast',
      done,
      `ทดสอบแยกเสียงด้านบน (ฟังหรือพูดก็ได้) ให้ผ่านอย่างน้อย 3 คู่ (ตอนนี้ ${passedCount}/3) เพื่อผ่านด่าน 0 และปลดล็อกบทสนทนาที่ 1!`
    )}
  `;

  body.querySelectorAll('[data-speak]').forEach((el) => {
    el.addEventListener('click', () => app.speak(el.dataset.speak));
  });

  body.querySelectorAll('[data-listen-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drill = CONTRAST_DRILLS.find((x) => x.id === btn.dataset.listenContrast);
      const target = Math.random() < 0.5 ? 'a' : 'b';
      contrastTest = { id: drill.id, mode: 'listen', target, result: null };
      renderContrastTab(body, container, app);
      app.speak(drill[target].speakWord);
    });
  });

  body.querySelectorAll('[data-speak-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drill = CONTRAST_DRILLS.find((x) => x.id === btn.dataset.speakContrast);
      const target = Math.random() < 0.5 ? 'a' : 'b';
      contrastTest = { id: drill.id, mode: 'speak', target, result: null, listening: false };
      renderContrastTab(body, container, app);
    });
  });

  body.querySelectorAll('[data-replay-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drill = CONTRAST_DRILLS.find((x) => x.id === btn.dataset.replayContrast);
      if (contrastTest) app.speak(drill[contrastTest.target].speakWord);
    });
  });

  body.querySelectorAll('[data-guess-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!contrastTest) return;
      const isRight = btn.dataset.guessContrast === contrastTest.target;
      contrastTest.result = isRight ? 'ok' : 'err';
      playFeedbackChime(isRight);
      recordActivity(app.state, 'pinyin', 1);
      if (isRight) {
        contrastPassedIds.add(contrastTest.id);
        if (contrastPassedIds.size >= 3) {
          markStepDone(app, 'contrast', '🎉 ยินดีด้วย! คุณผ่านด่าน 0 ครบทั้ง 5 ขั้นแล้ว พร้อมเริ่มบทที่ 1!');
        }
      }
      renderPinyinView(container, app);
    });
  });

  body.querySelectorAll('[data-run-speak-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!contrastTest) return;
      const drill = CONTRAST_DRILLS.find((x) => x.id === contrastTest.id);
      const expected = drill[contrastTest.target].speakWord;
      contrastTest.listening = true;
      renderContrastTab(body, container, app);
      speechEngine.startRecognition({
        onResult: (spoken, alts) => {
          let best = { spoken, score: scoreChineseSpeech(expected, spoken) };
          for (const a of alts) {
            const s = scoreChineseSpeech(expected, a);
            if (s > best.score) best = { spoken: a, score: s };
          }
          contrastTest.listening = false;
          contrastTest.spoken = best.spoken;
          contrastTest.score = best.score;
          const ok = best.score >= 50;
          contrastTest.result = ok ? 'ok' : 'err';
          playFeedbackChime(ok);
          app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
          recordActivity(app.state, 'speaking', 1);
          if (ok) {
            contrastPassedIds.add(contrastTest.id);
            if (contrastPassedIds.size >= 3) {
              markStepDone(app, 'contrast', '🎉 ยินดีด้วย! คุณผ่านด่าน 0 ครบทั้ง 5 ขั้นแล้ว พร้อมเริ่มบทที่ 1!');
            }
          }
          renderPinyinView(container, app);
        },
        onError: (msg) => {
          contrastTest.listening = false;
          contrastTest.result = 'err';
          contrastTest.error = msg;
          renderContrastTab(body, container, app);
        },
        onEnd: () => {
          if (contrastTest?.listening) {
            contrastTest.listening = false;
            renderContrastTab(body, container, app);
          }
        },
      });
    });
  });

  bindNextStepButton(body, container, app, 'contrast');
}

// ============================================================
// REUSABLE CHECKPOINT QUIZ UI FOR STAGE 0 STEPS
// ============================================================
function renderGenericCheckpointQuiz(body, container, app, onPass, onBack = null) {
  const qState = stepQuiz;
  const meta = STEP_META[qState.stepId];

  if (qState.finished) {
    const pct = Math.round((qState.score / qState.questions.length) * 100);
    const passed = qState.score >= qState.passScore;
    if (passed && !qState._passRecorded) {
      qState._passRecorded = true;
      onPass(pct);
    }
    body.innerHTML = `
      <div class="srs-card">
        <div style="font-size:44px;">${passed ? '🎉' : '💪'}</div>
        <h2 style="margin:8px 0;">คุณได้ ${qState.score} / ${qState.questions.length} คะแนน (${pct}%)</h2>
        <p style="color:var(--ink-muted);">
          ${
            passed
              ? `ผ่านเกณฑ์ (${qState.passScore}/${qState.questions.length}) แล้ว! ปลดล็อก "${meta.nextTitle}" เรียบร้อย`
              : `เกณฑ์ผ่านคือ ${qState.passScore}/${qState.questions.length} ข้อ ลองทบทวนเสียงแล้วสอบใหม่อีกครั้งนะครับ!`
          }
        </p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:16px;">
          ${passed ? `<button class="btn btn-jade" id="quiz-go-next">${meta.next ? `ไปต่อ: ${meta.nextTitle} →` : '🚀 เริ่มบทที่ 1 →'}</button>` : ''}
          <button class="btn btn-primary" id="quiz-retry">ทำแบบทดสอบอีกครั้ง</button>
          <button class="btn btn-outline" id="quiz-exit">กลับไปทบทวนขั้นนี้</button>
        </div>
      </div>
    `;
    body.querySelector('#quiz-go-next')?.addEventListener('click', () => {
      stepQuiz = null;
      pairMode = 'table';
      if (meta.next) switchTab(meta.next, container, app);
      else app.openLesson('daily-1', 'vocab');
    });
    body.querySelector('#quiz-retry').addEventListener('click', () => {
      qState.index = 0;
      qState.score = 0;
      qState.answered = null;
      qState.finished = false;
      qState._passRecorded = false;
      renderPinyinView(container, app);
      app.speak(qState.questions[0].speakText);
    });
    body.querySelector('#quiz-exit').addEventListener('click', () => {
      if (onBack) onBack();
      else {
        stepQuiz = null;
        renderPinyinView(container, app);
      }
    });
    return;
  }

  const q = qState.questions[qState.index];
  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span class="pill">ข้อที่ ${qState.index + 1} / ${qState.questions.length}</span>
        <span class="pill pill-jade">ถูกแล้ว ${qState.score} (เกณฑ์ผ่าน ${qState.passScore})</span>
      </div>
      <div style="font-weight:700; font-size:15.5px; margin-bottom:8px;">${qState.title}</div>
      <p style="color:var(--ink-muted); margin:0 0 14px; font-size:14.5px;">${q.prompt}</p>
      <button class="btn btn-primary" id="cq-play-btn" style="padding:12px 24px; font-size:16px;">🔊 ฟังเสียงโจทย์</button>

      <div class="grid-2" style="margin-top:18px;">
        ${q.choices.map((ch) => {
          let cls = 'btn btn-outline';
          if (qState.answered) {
            if (ch === q.answer) cls = 'btn btn-jade';
            else if (ch === qState.answered) cls = 'btn btn-primary';
          }
          return `<button class="${cls}" data-cq-choice="${ch.replace(/"/g, '&quot;')}" ${qState.answered ? 'disabled' : ''} style="padding:12px; white-space:normal;">${ch}</button>`;
        }).join('')}
      </div>

      ${
        qState.answered
          ? `
        <div class="${qState.answered === q.answer ? 'feedback-ok' : 'feedback-err'}" style="margin-top:16px; font-size:14px;">
          ${qState.answered === q.answer ? '✓ ถูกต้องครับ!' : `✗ เฉลยคือ "${q.answer}"`} — ${q.explain}
        </div>
        <button class="btn btn-primary" id="cq-next-btn" style="margin-top:12px;">
          ${qState.index + 1 < qState.questions.length ? 'ข้อถัดไป →' : 'ดูผลคะแนน'}
        </button>
      `
          : `<div style="margin-top:14px;"><button class="btn btn-outline btn-sm" id="cq-cancel">← กลับไปหน้าฝึก</button></div>`
      }
    </div>
  `;

  body.querySelector('#cq-play-btn').addEventListener('click', () => app.speak(q.speakText));
  body.querySelector('#cq-cancel')?.addEventListener('click', () => {
    if (onBack) onBack();
    else {
      stepQuiz = null;
      renderPinyinView(container, app);
    }
  });
  body.querySelectorAll('[data-cq-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      qState.answered = btn.dataset.cqChoice;
      const isRight = qState.answered === q.answer;
      if (isRight) qState.score++;
      playFeedbackChime(isRight);
      renderPinyinView(container, app);
    });
  });
  body.querySelector('#cq-next-btn')?.addEventListener('click', () => {
    qState.index++;
    qState.answered = null;
    if (qState.index >= qState.questions.length) {
      qState.finished = true;
      renderPinyinView(container, app);
    } else {
      renderPinyinView(container, app);
      app.speak(qState.questions[qState.index].speakText);
    }
  });
}
