// Stage 0: Speak-First Guided Pinyin & Tone Mastery Lab
// Compact mobile-first above-the-fold layout, truly LIVE pitch line drawing, persisted contrastPassedIds, honest streak
import {
  PINYIN_INITIAL_GROUPS,
  PINYIN_FINALS,
  MANDARIN_TONES,
  TONE_SANDHI_RULES,
  TONE_PAIRS,
  CONTRAST_DRILLS,
  TONE_QUIZ_BANK,
  SYLLABLE_COMBO_GROUPS,
  TONE_FLOW_PHRASES,
} from '../data/pinyinData.js';
import { formatTonePinyinHTML, scoreChineseSpeech } from '../engine/srs.js';
import { playToneContour, playFeedbackChime } from '../engine/toneAudio.js';
import { recordAndAnalyzeTone } from '../engine/pitchDetector.js';
import { speechEngine } from '../engine/speech.js';
import { recordActivity, saveState } from '../engine/storage.js';

const STAGE0_ORDER = ['tones', 'initials', 'finals', 'pairs', 'contrast'];
const STEP_META = {
  tones: { num: 1, label: '1. วรรณยุกต์', next: 'initials', nextTitle: 'ขั้นที่ 2: พยัญชนะ 23 เสียง' },
  initials: { num: 2, label: '2. พยัญชนะ', next: 'finals', nextTitle: 'ขั้นที่ 3: สระเดี่ยว & ประสม' },
  finals: { num: 3, label: '3. สระ', next: 'pairs', nextTitle: 'ขั้นที่ 4: คู่เสียงวรรณยุกต์' },
  pairs: { num: 4, label: '4. คู่เสียง', next: 'contrast', nextTitle: 'ขั้นที่ 5: แยกเสียงสับสน' },
  contrast: { num: 5, label: '5. แยกเสียง', next: null, nextTitle: 'บทที่ 1: ทักทาย แนะนำตัว' },
};

let activeTab = 'tones';
let toneChecks = {};
let activePitchTone = null;
let pitchProgress = 0;

let selectedInitial = PINYIN_INITIAL_GROUPS[0].items[0];
let selectedFinal = PINYIN_FINALS[0].items[0];
let selectedComboIdx = 0;
let dockListening = false;
let dockRecording = false;
let dockResult = null;
let dockAudioUrl = null;

let stepQuiz = null;
let pairMode = 'table';
let speakPairState = null;
let contrastTest = null;

export function setPinyinTab(tab) {
  if (STAGE0_ORDER.includes(tab)) activeTab = tab;
}

function isStepDone(app, stepId) {
  return (app.state.progress.stage0Steps || []).includes(stepId);
}

function isStepUnlocked(app, stepId) {
  if (app.state.settings.freeExplore) return true;
  const idx = STAGE0_ORDER.indexOf(stepId);
  if (idx <= 0) return true;
  return isStepDone(app, STAGE0_ORDER[idx - 1]);
}

function getPersistedContrastIds(app) {
  if (!Array.isArray(app.state.progress.contrastPassedIds)) {
    app.state.progress.contrastPassedIds = [];
  }
  return app.state.progress.contrastPassedIds;
}

function markStepDone(app, stepId, toastMsg = '') {
  if (!app.state.progress.stage0Steps) app.state.progress.stage0Steps = [];
  if (!app.state.progress.stage0Steps.includes(stepId)) {
    app.state.progress.stage0Steps.push(stepId);
    recordActivity(app.state, 'pinyin', 1, { countsForStreak: true });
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
  app.setHashSilently(`pinyin/${tab}`);
  renderPinyinView(container, app);
  window.scrollTo(0, 0);
}

export function renderPinyinView(container, app) {
  const doneSteps = app.state.progress.stage0Steps || [];
  const doneCount = STAGE0_ORDER.filter((s) => doneSteps.includes(s)).length;
  const pct = Math.round((doneCount / STAGE0_ORDER.length) * 100);

  if (!isStepUnlocked(app, activeTab)) {
    activeTab = STAGE0_ORDER.find((s) => !doneSteps.includes(s)) || 'tones';
  }

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <div>
        <h1 style="margin:0; font-size:21px;">🎵 ด่าน 0: พินอิน & วรรณยุกต์ (${doneCount}/5 ขั้น)</h1>
      </div>
      <label class="pill" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:6px 11px;">
        <input type="checkbox" id="toggle-free-explore-s0" ${app.state.settings.freeExplore ? 'checked' : ''} style="accent-color:var(--primary);" />
        <span>เปิดดูทุกขั้นอิสระ</span>
      </label>
    </div>

    <div class="progress-bar" style="margin-bottom:12px;">
      <div class="progress-fill" style="width:${pct}%"></div>
    </div>

    <div class="tabs tabs-scroll" id="pinyin-tabs" style="gap:6px; margin-bottom:14px;">
      ${STAGE0_ORDER.map((id) => {
        const done = isStepDone(app, id);
        const unlocked = isStepUnlocked(app, id);
        const icon = done ? '✓ ' : unlocked ? '' : '🔒 ';
        return `
          <button
            class="tab-btn ${activeTab === id ? 'active' : ''}"
            data-tab="${id}"
            data-locked="${unlocked ? '0' : '1'}"
            style="padding:7px 12px; font-size:13.5px; ${!unlocked ? 'opacity:0.5;' : ''}"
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
      if (btn.dataset.locked === '1') {
        const idx = STAGE0_ORDER.indexOf(btn.dataset.tab);
        const prevLabel = STEP_META[STAGE0_ORDER[Math.max(0, idx - 1)]].label;
        app.toast(`ผ่านด่านทดสอบของ "${prevLabel}" ก่อน หรือเปิด "เปิดดูทุกขั้นอิสระ" ด้านบนครับ`);
        return;
      }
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
          <div style="font-size:13.5px; color:var(--ink-muted);">${meta.next ? 'พร้อมไปขั้นถัดไปได้เลยครับ' : 'คุณผ่านด่าน 0 ครบทั้ง 5 ขั้นแล้ว! พร้อมลุยบทสนทนาที่ 1 กันเลย'}</div>
        </div>
        <button class="btn btn-jade" id="go-next-stage0">
          ${meta.next ? `ไปต่อ: ${meta.nextTitle} →` : '🚀 เริ่มบทสนทนาที่ 1 กันเลย →'}
        </button>
      </div>
    `;
  }
  return `
    <div class="card" style="margin-top:20px; border:2px dashed #E5C7A8; background:#FFFDF9; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div style="flex:1; min-width:220px;">
        <strong style="font-size:15px;">🎯 ด่านทดสอบก่อนไป "${meta.nextTitle}"</strong>
        <div style="font-size:13.5px; color:var(--ink-muted); margin-top:2px;">${requirementText}</div>
      </div>
      ${startQuizLabel ? `<button class="btn btn-primary" id="start-step-checkpoint">${startQuizLabel}</button>` : ''}
    </div>
  `;
}

function bindNextStepButton(body, container, app, stepId) {
  const meta = STEP_META[stepId];
  body.querySelector('#go-next-stage0')?.addEventListener('click', () => {
    if (meta.next) switchTab(meta.next, container, app);
    else app.openLesson('daily-1', 'vocab');
  });
}

// ============================================================
// STEP 1: 4 TONES + TRULY LIVE PITCH CONTOUR DRAWING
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
    <div style="font-size:13.5px; color:var(--ink-muted); margin-bottom:12px;">
      🎯 กด <strong>🔊 ฟัง</strong> แล้วกด <strong>🎤 พูดตาม</strong> ดูเส้นเสียงขยับสดบนกราฟ — พูดผ่าน <strong>2 เสียง</strong> (${spokenOk.length}/4) หรือทำควิซฟังด้านล่างเพื่อไปขั้นที่ 2
    </div>

    <div class="grid-2" style="margin-bottom:14px;">
      ${MANDARIN_TONES.slice(0, 4).map((t) => {
        const res = toneChecks[t.tone];
        const isRec = activePitchTone === t.tone;
        const passed = spokenOk.includes(t.tone);
        return `
          <div class="card" style="border-top: 4px solid ${t.color}; display:flex; flex-direction:column;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; min-height:40px;">
              <strong style="color:${t.color}; font-size:15px; line-height:1.35;">${t.name}</strong>
              <span class="pill ${passed ? 'pill-jade' : ''}">${passed ? '✓ ผ่านแล้ว' : `ระดับ ${t.chao}`}</span>
            </div>
            <svg viewBox="0 0 160 120" style="width:100%; height:100px; margin:6px 0; background:#FAF8F5; border-radius:8px;">
              <line x1="12" y1="26" x2="148" y2="26" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <line x1="12" y1="65" x2="148" y2="65" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <line x1="12" y1="106" x2="148" y2="106" stroke="#E8E1D6" stroke-dasharray="3 3" />
              <text x="4" y="30" font-size="9" fill="#9A9186">5</text>
              <text x="4" y="69" font-size="9" fill="#9A9186">3</text>
              <text x="4" y="109" font-size="9" fill="#9A9186">1</text>
              <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round" />
              <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-width="3" stroke-linecap="round" />
              <path id="live-pitch-path-${t.tone}" d="${res && res.svgPath ? res.svgPath : ''}" fill="none" stroke="${res && !isRec ? (res.ok ? '#15803D' : '#EA580C') : '#0F766E'}" stroke-width="4" stroke-dasharray="5 3" stroke-linecap="round" />
            </svg>
            <div style="margin-bottom:6px;">
              <span class="hanzi-md">${t.example.hanzi}</span>
              <span class="tone-${t.tone}" style="font-size:18px; margin-left:6px;">${t.example.pinyin}</span>
              <span style="font-size:13px; color:var(--ink-muted); margin-left:4px;">(${t.example.meaning})</span>
            </div>
            <div style="font-size:13px; color:var(--ink-muted); margin-bottom:10px; flex:1;">${t.thaiCompare}</div>
            <div style="display:flex; gap:7px; flex-wrap:wrap;">
              <button class="speak-btn" data-speak="${t.example.hanzi}">🔊 ฟัง</button>
              <button class="speak-btn" data-contour="${t.tone}">〰️ ทำนอง</button>
              <button class="btn ${isRec ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" data-pitch-tone="${t.tone}" ${activePitchTone !== null ? 'disabled' : ''}>
                ${isRec ? `🎙️ พูด "${t.example.pinyin}" เลย! (${pitchProgress}%)` : `🎤 พูดตาม (กราฟสด)`}
              </button>
            </div>
            ${
              res
                ? `
              <div class="${res.ok ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:10px; font-size:13px;">
                ${res.ok ? '✓ ' : '💡 '}${res.feedback}
                ${res.audioUrl ? `<div style="margin-top:6px;"><audio controls src="${res.audioUrl}" style="height:34px; width:100%;"></audio></div>` : ''}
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
        <div class="card neutral-tone-card" style="border-left: 4px solid ${t.color}; margin-bottom:14px;">
          <div style="flex:1; min-width:220px;">
            <strong style="color:${t.color}; font-size:15px;">${t.name}</strong>
            <div style="font-size:13px; color:var(--ink-muted); margin-top:2px;">${t.thaiCompare}</div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="hanzi-md">${t.example.hanzi}</span>
            <span class="tone-0" style="font-size:16px;">${t.example.pinyin} (${t.example.meaning})</span>
            <button class="speak-btn" data-speak="${t.example.hanzi}">🔊 ฟัง</button>
          </div>
        </div>
      `;
    })()}

    <details class="collapsible-card">
      <summary>⚡ กฎการผันเสียงสำคัญ 3 ข้อ (Tone Sandhi — อ่านเสริมเมื่อพร้อม)</summary>
      <div class="grid-3">
        ${TONE_SANDHI_RULES.map((rule) => `
          <div class="card-soft" style="display:flex; flex-direction:column;">
            <div class="pill pill-primary pill-wrap" style="margin-bottom:8px; width:fit-content;">${rule.formula}</div>
            <div style="font-weight:700; font-size:14.5px; margin-bottom:6px;">${rule.title}</div>
            <p style="font-size:13px; color:var(--ink-muted); margin:0 0 10px; flex:1;">${rule.detail}</p>
            <div>
              ${rule.examples.map((ex) => `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 9px; background:#fff; border-radius:8px; margin-bottom:6px;">
                  <div>
                    <div><strong style="font-size:16px;">${ex.hanzi}</strong> <span style="font-size:12px; color:var(--ink-muted);">(${ex.meaning})</span></div>
                    <div style="font-size:12px; color:var(--ink-muted);">${ex.written} → <strong style="color:var(--ink);">${ex.spoken}</strong></div>
                  </div>
                  <button class="speak-btn" data-speak="${ex.hanzi}" style="align-self:center;">🔊</button>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </details>

    ${renderNextStepBanner(
      'tones',
      done,
      `พูดตามให้ผ่านกราฟอย่างน้อย 3 เสียง (ตอนนี้ ${spokenOk.length}/4) หรือทำแบบทดสอบสุ่มฟัง 8 คำ (ผ่าน 6/8 ไม่ซ้ำเดิม)`,
      '🎧 สอบสุ่มฟังวรรณยุกต์ 8 ข้อ'
    )}
  `;

  // Passive audio listen does NOT inflate Streak
  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.speak));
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
        const res = await recordAndAnalyzeTone(tone, 1900, {
          onProgress: (p) => {
            pitchProgress = p;
            const activeBtn = body.querySelector(`[data-pitch-tone="${tone}"]`);
            const tObj = MANDARIN_TONES.find((x) => x.tone === tone);
            if (activeBtn && tObj) activeBtn.textContent = `🎙️ พูด "${tObj.example.pinyin}" เลย! (${p}%)`;
          },
          onLivePath: (liveD) => {
            const pathEl = body.querySelector(`#live-pitch-path-${tone}`);
            if (pathEl && liveD) pathEl.setAttribute('d', liveD);
          },
        });
        toneChecks[tone] = res;
        activePitchTone = null;
        playFeedbackChime(res.ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
        if (res.ok) {
          if (!app.state.progress.tonesSpokenOk) app.state.progress.tonesSpokenOk = [];
          if (!app.state.progress.tonesSpokenOk.includes(tone)) {
            app.state.progress.tonesSpokenOk.push(tone);
          }
          if (app.state.progress.tonesSpokenOk.length >= 3) {
            markStepDone(app, 'tones', '🎉 ยอดเยี่ยม! พูดผ่านวรรณยุกต์ครบ 3 เสียงแล้ว ปลดล็อกขั้นที่ 2 พยัญชนะ!');
          } else {
            saveState(app.state);
          }
        }
        renderPinyinView(container, app);
      } catch (err) {
        activePitchTone = null;
        app.toast(err.message || 'ไม่สามารถเปิดไมโครโฟนได้ ลองใช้ควิซฟังด้านล่างแทนครับ');
        renderTonesTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const qs = [...TONE_QUIZ_BANK]
      .sort(() => Math.random() - 0.5)
      .slice(0, 8)
      .map((item) => ({
        speakText: item.hanzi,
        prompt: `ฟังเสียงคำนี้ (${item.hanzi} · ${item.meaning}) แล้วเลือกวรรณยุกต์ที่ได้ยิน`,
        answer: `เสียงที่ ${item.tone}`,
        choices: ['เสียงที่ 1', 'เสียงที่ 2', 'เสียงที่ 3', 'เสียงที่ 4'],
        explain: `${item.hanzi} (${item.pinyin}) = เสียงที่ ${item.tone}`,
      }));
    stepQuiz = { stepId: 'tones', title: 'Bootcamp ขั้นที่ 1: สุ่มแยกวรรณยุกต์ 8 คำ (ผ่าน 6/8)', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 6 };
    renderTonesTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'tones');
}

// ============================================================
// STEP 2: 23 INITIALS + SPEAKING DOCK + CHECKPOINT QUIZ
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

    <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 12px;">👇 แตะเลือกพยัญชนะด้านล่างเพื่อฟังและฝึกพูดบนแท่นด้านบน:</p>

    ${PINYIN_INITIAL_GROUPS.map((group) => `
      <div style="margin-bottom:20px;">
        <div class="section-title" style="margin-top:0;">${group.title}</div>
        <div class="card-soft" style="margin-bottom:10px; padding:10px 14px; font-size:13.5px;">💡 ${group.tip}</div>
        <div class="grid-4">
          ${group.items.map((item) => `
            <div class="pinyin-tile ${sel.sym === item.sym ? 'active-tile' : ''}" data-pick-initial="${item.sym}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="pinyin-sym">${item.sym}</span>
                <span style="font-size:19px; font-weight:700;">${item.speakWord}</span>
              </div>
              <div style="font-size:13px; font-weight:600; margin-top:4px;">≈ ${item.thai}</div>
              <div style="font-size:12.5px; color:var(--ink-muted); margin-top:2px;">
                ${formatTonePinyinHTML(item.speakPinyin, app.state.settings.toneColors)} · ${item.speakMeaning}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    ${renderNextStepBanner(
      'initials',
      done,
      'ระบบจะสุ่มโจทย์ 8 ข้อจากพยัญชนะทั้ง 23 ตัวแบบไม่ซ้ำเดิม (เกณฑ์ผ่าน 6/8) เพื่อเช็กว่าหูคุณแยกเสียงพยัญชนะออกจริง',
      '🎯 สอบสุ่มพยัญชนะ 8 ข้อ (จาก 23 ตัว)'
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
        renderInitialsTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const picked = [...allInitials].sort(() => Math.random() - 0.5).slice(0, 8);
    const qs = picked.map((it) => {
      const distractors = allInitials
        .filter((x) => x.sym !== it.sym)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => `${x.sym} (≈ ${x.thai})`);
      const ans = `${it.sym} (≈ ${it.thai})`;
      return {
        speakText: it.speakWord,
        prompt: `ฟังคำนี้ ("${it.speakMeaning}") พยางค์แรกขึ้นต้นด้วยพยัญชนะใด?`,
        answer: ans,
        choices: [ans, ...distractors].sort(() => Math.random() - 0.5),
        explain: `${it.speakWord} (${it.speakPinyin}) ขึ้นต้นด้วย ${it.sym} — ${it.note}`,
      };
    });
    stepQuiz = { stepId: 'initials', title: 'Bootcamp ขั้นที่ 2: สุ่มแยกพยัญชนะ 8 ข้อ (ผ่าน 6/8)', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 6 };
    renderInitialsTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'initials');
}

// ============================================================
// STEP 3: FINALS + SPEAKING DOCK + CHECKPOINT QUIZ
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

    <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 12px;">👇 แตะเลือกสระด้านล่าง (เน้น <code>e</code>, <code>ü</code>, <code>an/ang</code>) แล้วฝึกพูดบนแท่นด้านบน:</p>

    ${PINYIN_FINALS.map((g) => `
      <div style="margin-bottom:20px;">
        <div class="section-title" style="margin-top:0;">${g.group}</div>
        <div class="grid-3">
          ${g.items.map((item) => `
            <div class="pinyin-tile ${sel.sym === item.sym ? 'active-tile' : ''}" data-pick-final="${item.sym}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="pinyin-sym">${item.sym}</span>
                <span style="font-size:19px; font-weight:700;">${item.speakWord}</span>
              </div>
              <div style="font-size:13px; color:var(--ink-muted); margin-top:2px;">
                ${formatTonePinyinHTML(item.speakPinyin, app.state.settings.toneColors)} · ${item.speakMeaning}
              </div>
              <div style="font-size:13.5px; font-weight:600; margin-top:3px; color:var(--amber);">ออกเสียง ≈ ${item.thai}</div>
              <div class="cue-line">${item.tip}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}

    <div class="card" style="margin-bottom:20px;">
      <strong style="font-size:16px;">🧪 เครื่องฝึกผสมเสียง พยัญชนะ × สระ × วรรณยุกต์ 4 เสียง</strong>
      <p style="margin:4px 0 10px; font-size:13.5px; color:var(--ink-muted);">เลือกคู่ผสมด้านล่าง แล้วกดฟังเทียบเสียง 1→2→3→4 ของคำเดียวกันเพื่อฝึกหูและปากให้แม่น!</p>
      <div class="tabs tabs-scroll" style="margin-bottom:12px; gap:6px;">
        ${SYLLABLE_COMBO_GROUPS.map((c, idx) => `
          <button class="tab-btn ${selectedComboIdx === idx ? 'active' : ''}" data-combo-idx="${idx}" style="padding:6px 12px; font-size:13px;">${c.label}</button>
        `).join('')}
      </div>
      <div class="grid-4">
        ${SYLLABLE_COMBO_GROUPS[selectedComboIdx].tones.map((t) => `
          <div class="pinyin-tile" data-speak="${t.hanzi}" style="text-align:center;">
            <span class="pill">เสียง ${t.tone}</span>
            <div class="hanzi-md" style="margin-top:4px;">${t.hanzi}</div>
            <div class="tone-${t.tone}" style="font-size:17px;">${t.pinyin}</div>
            <div style="font-size:12.5px; color:var(--ink-muted);">${t.meaning}</div>
          </div>
        `).join('')}
      </div>
    </div>

    ${renderNextStepBanner(
      'finals',
      done,
      'ระบบจะสุ่มโจทย์ 8 ข้อจากสระทั้ง 22 กลุ่มแบบไม่ซ้ำเดิม (เกณฑ์ผ่าน 6/8) เพื่อเช็กว่าคุณจำเสียงสระและกฎพินอินได้แม่น',
      '🎯 สอบสุ่มสระ 8 ข้อ (จาก 22 กลุ่ม)'
    )}
  `;

  bindSpeakingDock(body, container, app, sel.speakWord);

  body.querySelectorAll('[data-combo-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedComboIdx = Number(btn.dataset.comboIdx);
      renderFinalsTab(body, container, app);
    });
  });

  body.querySelectorAll('[data-speak]').forEach((el) => {
    el.addEventListener('click', () => app.speak(el.dataset.speak));
  });

  const allFinals = PINYIN_FINALS.flatMap((g) => g.items);
  body.querySelectorAll('[data-pick-final]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const found = allFinals.find((i) => i.sym === tile.dataset.pickFinal);
      if (found) {
        selectedFinal = found;
        dockResult = null;
        dockAudioUrl = null;
        app.speak(found.speakWord);
        renderFinalsTab(body, container, app);
      }
    });
  });

  body.querySelector('#start-step-checkpoint')?.addEventListener('click', () => {
    const picked = [...allFinals].sort(() => Math.random() - 0.5).slice(0, 8);
    const qs = picked.map((it) => {
      const distractors = allFinals
        .filter((x) => x.sym !== it.sym)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => `${x.sym} (≈ ${x.thai})`);
      const ans = `${it.sym} (≈ ${it.thai})`;
      return {
        speakText: it.speakWord,
        prompt: `ฟังคำว่า "${it.speakMeaning}" (${it.speakWord}) มีสระกลุ่มใดอยู่ในคำนี้?`,
        answer: ans,
        choices: [ans, ...distractors].sort(() => Math.random() - 0.5),
        explain: `${it.speakWord} (${it.speakPinyin}) ฝึกสระ ${it.sym} — ${it.tip}`,
      };
    });
    stepQuiz = { stepId: 'finals', title: 'Bootcamp ขั้นที่ 3: สุ่มแยกสระ 8 ข้อ (ผ่าน 6/8)', questions: qs, index: 0, score: 0, answered: null, finished: false, passScore: 6 };
    renderFinalsTab(body, container, app);
    app.speak(qs[0].speakText);
  });

  bindNextStepButton(body, container, app, 'finals');
}

function renderSpeakingDock(app, { badge, headline, tip, word, pinyin, meaning }) {
  const canASR = speechEngine.supportsRecognition();
  return `
    <div class="speaking-dock">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
        <div style="flex:1; min-width:220px;">
          <span class="pill pill-primary">${badge}</span>
          <div style="font-size:17.5px; font-weight:700; margin-top:6px;">${headline}</div>
          <div style="font-size:13.5px; color:var(--ink-muted); margin-top:2px;">💡 วิธีวางปาก/ลิ้น: ${tip}</div>
        </div>
        <div class="card" style="padding:12px 14px; min-width:240px; background:#fff; flex:1;">
          <div style="font-size:12px; color:var(--ink-muted);">คำฝึกออกเสียงจริง (2 พยางค์):</div>
          <div style="display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; margin-top:2px;">
            <span class="hanzi-md">${word}</span>
            <span>${formatTonePinyinHTML(pinyin, app.state.settings.toneColors)}</span>
            <span style="font-size:13px; color:var(--ink-muted);">(${meaning})</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button class="speak-btn" id="dock-listen-btn">🔊 ฟัง</button>
            <button class="btn ${dockRecording ? 'btn-primary pulse-recording' : 'btn-outline'} btn-sm" id="dock-rec-btn">
              ${dockRecording ? '⏹ หยุดอัด' : '🔴 อัดเสียงเทียบ'}
            </button>
            ${
              canASR
                ? `<button class="btn ${dockListening ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" id="dock-asr-btn">
                    ${dockListening ? '🎧 พูดเลย!' : '🎤 ตรวจเสียง'}
                  </button>`
                : ''
            }
          </div>
        </div>
      </div>
      ${
        dockResult
          ? `<div class="${dockResult.ok ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:10px; font-size:13.5px;">${dockResult.text}</div>`
          : ''
      }
      ${
        dockAudioUrl
          ? `<div class="speech-box" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px;">
              <span style="font-size:13px; font-weight:600;">ฟังเสียงที่คุณอัดไว้เทียบกับต้นฉบับ:</span>
              <audio controls src="${dockAudioUrl}" style="height:34px; max-width:100%;"></audio>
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
            ? `✓ ชัดเจน! ระบบได้ยิน "${best.spoken}" (ตรง ${best.score}%) — หมายเหตุ: ใช้เทียบกับเสียงต้นฉบับเพื่อเช็กวรรณยุกต์ด้วยนะครับ`
            : `ระบบได้ยิน "${best.spoken}" (ตรง ${best.score}%) ลองกดฟังต้นฉบับแล้วเน้นตำแหน่งลิ้นใหม่อีกครั้ง`,
        };
        playFeedbackChime(ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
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
      const { url, hasVoice } = await speechEngine.stopRecording();
      dockRecording = false;
      dockAudioUrl = url;
      if (!hasVoice) {
        dockResult = { ok: false, text: 'ไม่ได้ยินเสียงพูดในคลิปที่อัด ลองพูดให้ดังขึ้นใกล้ไมค์อีกครั้งนะครับ' };
      } else {
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
      }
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
// STEP 4: TONE PAIRS — LISTEN & SPEAK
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
  const canASR = speechEngine.supportsRecognition();

  body.innerHTML = `
    <div class="card" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div style="flex:1; min-width:240px;">
        <strong style="font-size:16.5px;">🏆 ทดสอบ 20 คู่เสียงวรรณยุกต์</strong>
        <p style="margin:4px 0 0; font-size:13.5px; color:var(--ink-muted);">
          เลือกผ่านอย่างใดอย่างหนึ่ง: ทดสอบฟัง ≥ 6/8 ${canASR ? 'หรือ พูดออกเสียง ≥ 4/6 ' : ''}เพื่อไปขั้นที่ 5 (คะแนนฝึกหูสูงสุด: <strong>${app.state.progress.toneQuizBest || 0}%</strong>)
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="start-pair-listen">🎧 ทดสอบฟัง (8 ข้อ)</button>
        ${canASR ? '<button class="btn btn-outline" id="start-pair-speak">🎤 ทดสอบพูด (6 คำ)</button>' : ''}
      </div>
    </div>

    <div class="grid-4">
      ${TONE_PAIRS.map((tp) => `
        <div class="pinyin-tile" data-speak="${tp.hanzi}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="pill pill-indigo">คู่ ${tp.pair}</span>
            <span>🔊</span>
          </div>
          <div class="hanzi-md" style="margin-top:6px;">${tp.hanzi}</div>
          <div class="pinyin-line">${formatTonePinyinHTML(tp.pinyin, app.state.settings.toneColors)}</div>
          <div style="font-size:13px; margin-top:2px;">${tp.meaning}</div>
          <div class="cue-line">${tp.note}</div>
        </div>
      `).join('')}
    </div>

    <div class="section-title">🗣️ ฝึกออกเสียงชุดคำยาว 3–5 พยางค์ (Tone Flow — กดฟังแล้วพูดตามให้ลื่น!)</div>
    <div class="grid-2" style="margin-bottom:14px;">
      ${TONE_FLOW_PHRASES.map((p) => `
        <div class="card" style="padding:13px 15px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="display:flex; align-items:center; gap:8px;">
              <strong style="font-size:19px;">${p.hanzi}</strong>
              <span class="pill">${p.tones}</span>
            </div>
            <div class="pinyin-line">${formatTonePinyinHTML(p.pinyin, app.state.settings.toneColors)}</div>
            <div style="font-size:13px; color:var(--ink-muted);">${p.meaning}</div>
          </div>
          <button class="speak-btn" data-speak="${p.hanzi}">🔊 ฟัง</button>
        </div>
      `).join('')}
    </div>

    ${renderNextStepBanner(
      'pairs',
      done,
      'กด "🎧 ทดสอบฟัง (8 ข้อ)" หรือ "🎤 ทดสอบพูด (6 คำ)" ด้านบนให้ผ่านเกณฑ์เพื่อปลดล็อกขั้นที่ 5'
    )}
  `;

  body.querySelector('#start-pair-speak')?.addEventListener('click', () => {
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
        <h2 style="margin:8px 0;">พูดผ่านเกณฑ์ ${st.passed} / ${st.items.length} คำ</h2>
        <p style="color:var(--ink-muted);">
          ${passed ? 'ยอดเยี่ยม! ปลดล็อกขั้นที่ 5 แล้วครับ' : 'เกณฑ์ผ่านคือ 4/6 คำ ลองฝึกพูดอีกรอบหรือสลับไปทำแบบทดสอบฟังก็ได้ครับ'}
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
  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span class="pill">คำที่ ${st.index + 1} / ${st.items.length}</span>
        <span class="pill pill-jade">ผ่านแล้ว ${st.passed} (เกณฑ์ 4/6)</span>
      </div>
      <span class="pill pill-indigo">คู่เสียง ${item.pair} · ${item.note}</span>
      <div class="hanzi-lg" style="margin:12px 0 4px;">${item.hanzi}</div>
      <div class="pinyin-line" style="font-size:20px;">${formatTonePinyinHTML(item.pinyin, app.state.settings.toneColors)}</div>
      <div style="font-size:15px; color:var(--ink-muted); margin-bottom:16px;">${item.meaning}</div>

      <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-outline" id="sp-listen">🔊 ฟังต้นฉบับก่อน</button>
        <button class="btn ${st.listening ? 'btn-primary pulse-recording' : 'btn-primary'}" id="sp-mic">
          ${st.listening ? '🎧 กำลังฟัง... พูดเลย!' : '🎤 กดพูดคำนี้ใส่ไมค์'}
        </button>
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
      <div style="margin-top:12px;"><button class="btn btn-outline btn-sm" id="sp-exit">← กลับไปตารางคู่เสียง</button></div>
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
        if (ok && !st.lastResult?.counted) st.passed++;
        st.lastResult = {
          ok,
          counted: ok,
          text: ok
            ? `✓ ชัดเจน! ระบบได้ยิน "${best.spoken}" (ตรง ${best.score}%)`
            : `ระบบได้ยิน "${best.spoken}" (ตรง ${best.score}%) — ลองฟังต้นฉบับแล้วพูดซ้ำอีกที หรือกดข้าม`,
        };
        playFeedbackChime(ok);
        app.state.progress.speakingPractices = (app.state.progress.speakingPractices || 0) + 1;
        recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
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
// STEP 5: CONTRAST DRILLS — PERSISTED PROGRESS IN STATE
// ============================================================
function renderContrastTab(body, container, app) {
  const done = isStepDone(app, 'contrast');
  const passedList = getPersistedContrastIds(app);
  const passedCount = passedList.length;
  const canASR = speechEngine.supportsRecognition();

  body.innerHTML = `
    <div style="font-size:13.5px; color:var(--ink-muted); margin-bottom:12px;">
      🎯 ทดสอบแยกเสียงด้านล่างให้ผ่านอย่างน้อย <strong>3 คู่</strong> (ฟังหรือพูดก็ได้ · ผ่านแล้ว <strong>${passedCount}/3 คู่</strong>) เพื่อจบด่าน 0 สมบูรณ์
    </div>

    <div class="grid-2 grid-align-start">
      ${CONTRAST_DRILLS.map((d) => {
        const activeTest = contrastTest && contrastTest.id === d.id ? contrastTest : null;
        const passed = passedList.includes(d.id);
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
                  <button class="speak-btn" data-replay-contrast="${d.id}">🔊 ฟังอีกครั้ง</button>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" data-guess-contrast="a">ตอบ ${d.a.speakWord}</button>
                    <button class="btn btn-outline btn-sm" data-guess-contrast="b">ตอบ ${d.b.speakWord}</button>
                  </div>
                </div>
                ${
                  activeTest.result
                    ? `<div class="${activeTest.result === 'ok' ? 'feedback-ok' : 'feedback-err'}" style="margin-top:8px; font-size:13px;">
                        ${activeTest.result === 'ok' ? '✓ ถูกต้อง! แยกเสียงได้แม่นมาก' : `✗ คำที่พูดคือ ${d[activeTest.target].speakWord} (${d[activeTest.target].speakPinyin})`}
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
                  พูดคำนี้ให้ชัด: <strong>${d[activeTest.target].speakWord}</strong> (${d[activeTest.target].speakPinyin} · ${d[activeTest.target].speakMeaning})
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button class="speak-btn" data-speak="${d[activeTest.target].speakWord}">🔊 ฟัง</button>
                  <button class="btn ${activeTest.listening ? 'btn-primary pulse-recording' : 'btn-primary'} btn-sm" data-run-speak-contrast="${d.id}">
                    ${activeTest.listening ? '🎧 พูดเลย!' : '🎤 กดพูดใส่ไมค์'}
                  </button>
                </div>
                ${
                  activeTest.result
                    ? `<div class="${activeTest.result === 'ok' ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:8px; font-size:13px;">
                        ${activeTest.error || (activeTest.result === 'ok' ? `✓ ชัดเจน! ระบบได้ยิน "${activeTest.spoken}" (${activeTest.score}%)` : `ระบบได้ยิน "${activeTest.spoken}" (${activeTest.score}%) ลองพูดซ้ำอีกที`)}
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
      `ทดสอบแยกเสียงด้านบน (ฟังหรือพูดก็ได้) ให้ผ่านอย่างน้อย 3 คู่ (ตอนนี้ ${passedCount}/3 คู่) เพื่อจบด่าน 0`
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
      recordActivity(app.state, 'pinyin', 1, { countsForStreak: true });
      if (isRight) {
        const list = getPersistedContrastIds(app);
        if (!list.includes(contrastTest.id)) list.push(contrastTest.id);
        saveState(app.state);
        if (list.length >= 3) {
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
          recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
          if (ok) {
            const list = getPersistedContrastIds(app);
            if (!list.includes(contrastTest.id)) list.push(contrastTest.id);
            saveState(app.state);
            if (list.length >= 3) {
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
              ? `ผ่านเกณฑ์ (${qState.passScore}/${qState.questions.length}) แล้ว! ไป "${meta.nextTitle}" กันต่อเลย`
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
        <span class="pill pill-jade">ถูก ${qState.score} (เกณฑ์ ${qState.passScore})</span>
      </div>
      <div style="font-weight:700; font-size:15px; margin-bottom:6px;">${qState.title}</div>
      <p style="color:var(--ink-muted); margin:0 0 12px; font-size:14px;">${q.prompt}</p>
      <button class="btn btn-primary" id="cq-play-btn" style="padding:11px 22px; font-size:15.5px;">🔊 ฟังเสียงโจทย์</button>

      <div class="grid-2" style="margin-top:16px;">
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
        <div class="${qState.answered === q.answer ? 'feedback-ok' : 'feedback-err'}" style="margin-top:14px; font-size:13.5px;">
          ${qState.answered === q.answer ? '✓ ถูกต้องครับ!' : `✗ เฉลยคือ "${q.answer}"`} — ${q.explain}
        </div>
        <button class="btn btn-primary" id="cq-next-btn" style="margin-top:12px;">
          ${qState.index + 1 < qState.questions.length ? 'ข้อถัดไป →' : 'ดูผลคะแนน'}
        </button>
      `
          : `<div style="margin-top:12px;"><button class="btn btn-outline btn-sm" id="cq-cancel">← กลับไปหน้าฝึก</button></div>`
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
