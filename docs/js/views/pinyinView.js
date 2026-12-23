// Stage 0: Pinyin Chart, 4 Tones SVG Visualizer, Tone Sandhi, Tone Pairs Trainer & Sound Contrast Quiz
import {
  PINYIN_INITIAL_GROUPS,
  PINYIN_FINALS,
  MANDARIN_TONES,
  TONE_SANDHI_RULES,
  TONE_PAIRS,
  CONTRAST_DRILLS,
} from '../data/pinyinData.js';
import { formatTonePinyinHTML } from '../engine/srs.js';
import { playToneContour, playFeedbackChime } from '../engine/toneAudio.js';
import { recordActivity } from '../engine/storage.js';

let activeTab = 'tones'; // 'tones' | 'initials' | 'finals' | 'pairs' | 'contrast'
let quizState = null;
let contrastQuiz = null;

export function renderPinyinView(container, app) {
  container.innerHTML = `
    <div class="page-header">
      <h1>🎵 ด่าน 0: ปูฐานพินอินและวรรณยุกต์ (Pinyin & Tone Lab)</h1>
      <p>หัวใจที่ทำให้คนจีนฟังคุณรู้เรื่องตั้งแต่วันแรก กดที่การ์ดเพื่อฟังเสียงจริงและฝึกแยกเสียงวรรณยุกต์</p>
    </div>

    <div class="tabs" id="pinyin-tabs">
      <button class="tab-btn ${activeTab === 'tones' ? 'active' : ''}" data-tab="tones">1. วรรณยุกต์ 4 เสียง & กฎผันเสียง</button>
      <button class="tab-btn ${activeTab === 'initials' ? 'active' : ''}" data-tab="initials">2. พยัญชนะ 23 เสียง</button>
      <button class="tab-btn ${activeTab === 'finals' ? 'active' : ''}" data-tab="finals">3. สระเดี่ยว & สระประสม</button>
      <button class="tab-btn ${activeTab === 'pairs' ? 'active' : ''}" data-tab="pairs">4. ฝึกจับคู่เสียงวรรณยุกต์ (Quiz)</button>
      <button class="tab-btn ${activeTab === 'contrast' ? 'active' : ''}" data-tab="contrast">5. แยกเสียงสับสน (zh/z, u/ü)</button>
    </div>

    <div id="pinyin-body"></div>
  `;

  container.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderPinyinView(container, app);
    });
  });

  const body = container.querySelector('#pinyin-body');
  if (activeTab === 'tones') renderTonesTab(body, app);
  else if (activeTab === 'initials') renderInitialsTab(body, app);
  else if (activeTab === 'finals') renderFinalsTab(body, app);
  else if (activeTab === 'pairs') renderTonePairsTab(body, app);
  else if (activeTab === 'contrast') renderContrastTab(body, app);
}

function renderTonesTab(body, app) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:18px;">
      <strong>🎯 ทำไมคนไทยได้เปรียบ แต่ยังต้องฝึกวรรณยุกต์จีน?</strong>
      <p style="margin:6px 0 0; font-size:14px; color:var(--ink-muted);">
        ภาษาไทยมี 5 เสียง ทำให้หูคนไทยแยกเสียงสูง-ต่ำได้ง่ายกว่าฝรั่งมาก! แต่เสียงจีนมี "ทรงเสียง" ต่างจากไทยเล็กน้อย โดยเฉพาะ <strong>เสียง 1 (สูงกว่าเสียงสามัญไทย)</strong> และ <strong>เสียง 3 (กดต่ำลึกในลำคอ)</strong> กดฟังทั้งกราฟเสียงและเสียงพูดตัวอย่างด้านล่างได้เลยครับ
      </p>
    </div>

    <div class="grid-2" style="margin-bottom:14px;">
      ${MANDARIN_TONES.slice(0, 4).map((t) => `
        <div class="card" style="border-top: 4px solid ${t.color}; display:flex; flex-direction:column;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; min-height:44px;">
            <strong style="color:${t.color}; font-size:15px; line-height:1.35;">${t.name}</strong>
            <span class="pill">ระดับ ${t.chao}</span>
          </div>
          <svg viewBox="0 0 160 120" style="width:100%; height:92px; margin:8px 0; background:#FAF8F5; border-radius:8px;">
            <line x1="12" y1="26" x2="148" y2="26" stroke="#E8E1D6" stroke-dasharray="3 3" />
            <line x1="12" y1="65" x2="148" y2="65" stroke="#E8E1D6" stroke-dasharray="3 3" />
            <line x1="12" y1="106" x2="148" y2="106" stroke="#E8E1D6" stroke-dasharray="3 3" />
            <text x="4" y="30" font-size="9" fill="#9A9186">5</text>
            <text x="4" y="69" font-size="9" fill="#9A9186">3</text>
            <text x="4" y="109" font-size="9" fill="#9A9186">1</text>
            <path d="${t.svgPath}" fill="none" stroke="${t.color}" stroke-width="5" stroke-linecap="round" />
          </svg>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
            <div>
              <span class="hanzi-md">${t.example.hanzi}</span>
              <span class="tone-${t.tone}" style="font-size:18px; margin-left:6px;">${t.example.pinyin}</span>
              <span style="font-size:13px; color:var(--ink-muted); margin-left:4px;">(${t.example.meaning})</span>
            </div>
          </div>
          <div style="font-size:13.5px; color:var(--ink-muted); margin-bottom:12px; flex:1;">${t.thaiCompare}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="speak-btn" data-speak="${t.example.hanzi}">🔊 ฟังคำพูด</button>
            <button class="speak-btn" data-contour="${t.tone}">〰️ ฟังทำนองเสียง</button>
          </div>
        </div>
      `).join('')}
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

    <div class="section-title">⚡ กฎการผันเสียงสำคัญ 3 ข้อ (Tone Sandhi — รู้แล้วพูดลื่นเหมือนเจ้าของภาษา)</div>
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
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.speak(btn.dataset.speak);
      recordActivity(app.state, 'pinyin', 1);
      app.state.progress.pinyinDrillsDone = (app.state.progress.pinyinDrillsDone || 0) + 1;
    });
  });
  body.querySelectorAll('[data-contour]').forEach((btn) => {
    btn.addEventListener('click', () => playToneContour(Number(btn.dataset.contour)));
  });
}

function renderInitialsTab(body, app) {
  body.innerHTML = PINYIN_INITIAL_GROUPS.map((group) => `
    <div style="margin-bottom:24px;">
      <div class="section-title" style="margin-top:0;">${group.title}</div>
      <div class="card-soft" style="margin-bottom:12px; padding:12px 15px; font-size:13.5px;">
        💡 ${group.tip}
      </div>
      <div class="grid-4">
        ${group.items.map((item) => `
          <div class="pinyin-tile" data-speak="${item.sample}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="pinyin-sym">${item.sym}</span>
              <span style="font-size:20px; font-weight:700;">${item.sample}</span>
            </div>
            <div style="font-size:13.5px; font-weight:600; margin-top:4px;">≈ ${item.thai}</div>
            <div style="font-size:13px; color:var(--ink-muted); margin-top:2px;">
              ตัวอย่าง: ${formatTonePinyinHTML(item.samplePinyin, app.state.settings.toneColors)} (${item.sampleMeaning})
            </div>
            <div class="cue-line">${item.note}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  body.querySelectorAll('[data-speak]').forEach((tile) => {
    tile.addEventListener('click', () => {
      app.speak(tile.dataset.speak);
      recordActivity(app.state, 'pinyin', 1);
    });
  });
}

function renderFinalsTab(body, app) {
  body.innerHTML = PINYIN_FINALS.map((g) => `
    <div style="margin-bottom:24px;">
      <div class="section-title" style="margin-top:0;">${g.group}</div>
      <div class="grid-3">
        ${g.items.map((item) => `
          <div class="pinyin-tile" data-speak="${item.sample}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="pinyin-sym">${item.sym}</span>
              <span style="font-size:22px; font-weight:700;">${item.sample} <small style="font-size:13px; color:var(--ink-muted);">${item.samplePinyin}</small></span>
            </div>
            <div style="font-size:14px; font-weight:600; margin-top:4px; color:var(--amber);">ออกเสียง ≈ ${item.thai}</div>
            <div class="cue-line">${item.tip}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  body.querySelectorAll('[data-speak]').forEach((tile) => {
    tile.addEventListener('click', () => {
      app.speak(tile.dataset.speak);
      recordActivity(app.state, 'pinyin', 1);
    });
  });
}

function startTonePairQuiz() {
  // Exclude 3+3 from blind listening quiz because Tone Sandhi makes it sound identical to 2+3
  const pool = TONE_PAIRS.filter((x) => x.pair !== '3+3')
    .sort(() => Math.random() - 0.5)
    .slice(0, 8)
    .map((x) => ({ ...x }));
  quizState = {
    questions: pool,
    index: 0,
    score: 0,
    answered: null,
    finished: false,
  };
}

function renderTonePairsTab(body, app) {
  if (!quizState) {
    body.innerHTML = `
      <div class="card" style="margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        <div>
          <strong style="font-size:17px;">🏆 แบบทดสอบฟังคู่เสียงวรรณยุกต์ (Tone Pairs Quiz)</strong>
          <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">
            คนจีนพูดคำทีละ 2 พยางค์เป็นหลัก! ฝึกฟังแล้วทายคู่เสียง (เช่น 1+2, 3+1, 4+0) เพื่อลับหูให้คมระดับเจ้าของภาษา (คะแนนสูงสุดของคุณ: <strong>${app.state.progress.toneQuizBest || 0}%</strong>)
          </p>
        </div>
        <button class="btn btn-primary" id="start-tone-quiz">🎧 เริ่มทดสอบ 8 ข้อ</button>
      </div>

      <div class="section-title" style="margin-top:0;">ตาราง 20 คู่เสียงวรรณยุกต์มาตรฐาน (กดเพื่อฟังและฝึกพูดตาม)</div>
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
    `;

    body.querySelector('#start-tone-quiz').addEventListener('click', () => {
      startTonePairQuiz();
      renderTonePairsTab(body, app);
      app.speak(quizState.questions[0].hanzi);
    });
    body.querySelectorAll('[data-speak]').forEach((el) => {
      el.addEventListener('click', () => app.speak(el.dataset.speak));
    });
    return;
  }

  if (quizState.finished) {
    const pct = Math.round((quizState.score / quizState.questions.length) * 100);
    body.innerHTML = `
      <div class="srs-card">
        <div style="font-size:44px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h2 style="margin:8px 0;">คุณได้ ${quizState.score} / ${quizState.questions.length} คะแนน (${pct}%)</h2>
        <p style="color:var(--ink-muted);">
          ${pct >= 80 ? 'หูของคุณแยกเสียงวรรณยุกต์จีนได้แม่นยำมากแล้ว! พร้อมลุยบทสนทนาจริงได้เลย' : 'เยี่ยมมากที่ได้ฝึก! ลองฟังตารางคู่เสียงแล้วมาทดสอบใหม่อีกรอบจนเกิน 80% นะครับ'}
        </p>
        <div style="display:flex; justify-content:center; gap:10px; margin-top:18px;">
          <button class="btn btn-primary" id="retry-tone-quiz">ทำแบบทดสอบอีกครั้ง</button>
          <button class="btn btn-outline" id="back-tone-table">กลับไปดูตาราง 20 คู่เสียง</button>
        </div>
      </div>
    `;
    body.querySelector('#retry-tone-quiz').addEventListener('click', () => {
      startTonePairQuiz();
      renderTonePairsTab(body, app);
      app.speak(quizState.questions[0].hanzi);
    });
    body.querySelector('#back-tone-table').addEventListener('click', () => {
      quizState = null;
      renderTonePairsTab(body, app);
    });
    return;
  }

  const q = quizState.questions[quizState.index];
  // Build 4 distinct choices including correct pair
  const distractors = TONE_PAIRS.filter((x) => x.pair !== q.pair)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((x) => x.pair);
  if (!q._choices) {
    q._choices = [q.pair, ...distractors].sort(() => Math.random() - 0.5);
  }

  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <span class="pill">ข้อที่ ${quizState.index + 1} / ${quizState.questions.length}</span>
        <span class="pill pill-jade">ถูกแล้ว ${quizState.score} ข้อ</span>
      </div>
      <p style="color:var(--ink-muted); margin-bottom:14px;">กดฟังเสียงคำนี้ แล้วเลือกคู่เสียงวรรณยุกต์ที่ได้ยิน:</p>
      <button class="btn btn-primary" id="quiz-play-btn" style="padding:14px 26px; font-size:17px;">🔊 ฟังเสียงคำนี้</button>
      <div style="margin-top:10px; font-size:13px; color:var(--ink-muted);">คำใบ้ความหมาย: ${q.meaning}</div>

      <div class="grid-2" style="margin-top:22px;">
        ${q._choices.map((pair) => {
          let cls = 'btn btn-outline';
          if (quizState.answered) {
            if (pair === q.pair) cls = 'btn btn-jade';
            else if (pair === quizState.answered) cls = 'btn btn-primary';
          }
          return `<button class="${cls}" data-choice="${pair}" ${quizState.answered ? 'disabled' : ''} style="padding:14px; font-size:17px;">เสียง ${pair}</button>`;
        }).join('')}
      </div>

      ${
        quizState.answered
          ? `
        <div class="${quizState.answered === q.pair ? 'feedback-ok' : 'feedback-err'}" style="margin-top:18px;">
          ${quizState.answered === q.pair ? 'ถูกต้องครับ!' : `เฉลยคือ เสียง ${q.pair}`} —
          <strong>${q.hanzi}</strong> (${q.pinyin}) · ${q.note}
        </div>
        <button class="btn btn-primary" id="quiz-next-btn" style="margin-top:14px;">
          ${quizState.index + 1 < quizState.questions.length ? 'ข้อถัดไป →' : 'ดูผลคะแนน'}
        </button>
      `
          : ''
      }
    </div>
  `;

  body.querySelector('#quiz-play-btn').addEventListener('click', () => app.speak(q.hanzi));
  body.querySelectorAll('[data-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.choice;
      quizState.answered = choice;
      const isRight = choice === q.pair;
      if (isRight) quizState.score++;
      playFeedbackChime(isRight);
      renderTonePairsTab(body, app);
    });
  });

  body.querySelector('#quiz-next-btn')?.addEventListener('click', () => {
    quizState.index++;
    quizState.answered = null;
    if (quizState.index >= quizState.questions.length) {
      quizState.finished = true;
      const pct = Math.round((quizState.score / quizState.questions.length) * 100);
      if (pct > (app.state.progress.toneQuizBest || 0)) {
        app.state.progress.toneQuizBest = pct;
      }
      app.state.progress.toneQuizCount = (app.state.progress.toneQuizCount || 0) + 1;
      recordActivity(app.state, 'pinyin', 1);
      renderTonePairsTab(body, app);
    } else {
      renderTonePairsTab(body, app);
      app.speak(quizState.questions[quizState.index].hanzi);
    }
  });
}

function renderContrastTab(body, app) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:18px;">
      <strong>👂 ฝึกแยกคู่เสียงที่คนไทยมักออกเสียงปนกัน</strong>
      <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">
        กดฟังสลับไปมาระหว่าง A และ B เพื่อจับความต่างของเสียงลิ้นม้วน / ลิ้นราบ และเสียงพ่นลม / ไม่พ่นลม แล้วกดปุ่ม <strong>"🎲 สุ่มทายเสียง"</strong> เพื่อทายว่าเสียงที่ได้ยินคือคำไหน!
      </p>
    </div>

    <div class="grid-2 grid-align-start">
      ${CONTRAST_DRILLS.map((d) => {
        const activeTest = contrastQuiz && contrastQuiz.id === d.id ? contrastQuiz : null;
        return `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
              <strong style="font-size:14.5px; line-height:1.35;">${d.title}</strong>
              <button class="btn btn-soft btn-sm" data-test-contrast="${d.id}">🎲 สุ่มทายเสียง</button>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="pinyin-tile" data-speak="${d.a.hanzi}" style="text-align:center;">
                <div class="hanzi-md">${d.a.hanzi}</div>
                <div class="pinyin-line">${formatTonePinyinHTML(d.a.pinyin, app.state.settings.toneColors)}</div>
                <div style="font-size:13px; color:var(--ink-muted);">${d.a.meaning}</div>
              </div>
              <div class="pinyin-tile" data-speak="${d.b.hanzi}" style="text-align:center;">
                <div class="hanzi-md">${d.b.hanzi}</div>
                <div class="pinyin-line">${formatTonePinyinHTML(d.b.pinyin, app.state.settings.toneColors)}</div>
                <div style="font-size:13px; color:var(--ink-muted);">${d.b.meaning}</div>
              </div>
            </div>
            <div class="cue-line" style="margin-top:10px;">💡 ${d.tip}</div>
            ${
              activeTest
                ? `
              <div class="speech-box">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                  <button class="speak-btn" data-replay-contrast="${d.id}">🔊 ฟังเสียงปริศนาอีกครั้ง</button>
                  <div style="display:flex; gap:8px;">
                    <button class="btn btn-outline btn-sm" data-guess-contrast="a">ตอบ ${d.a.hanzi} (${d.a.pinyin})</button>
                    <button class="btn btn-outline btn-sm" data-guess-contrast="b">ตอบ ${d.b.hanzi} (${d.b.pinyin})</button>
                  </div>
                </div>
                ${
                  activeTest.result
                    ? `<div class="${activeTest.result === 'ok' ? 'feedback-ok' : 'feedback-err'}" style="margin-top:8px; font-size:13px;">
                        ${activeTest.result === 'ok' ? '✓ ถูกต้อง! แยกเสียงได้แม่นมาก' : `✗ คำที่พูดคือ ${activeTest.target === 'a' ? `${d.a.hanzi} (${d.a.pinyin})` : `${d.b.hanzi} (${d.b.pinyin})`} ลองฟังเทียบอีกทีครับ`}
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
  `;

  body.querySelectorAll('[data-speak]').forEach((el) => {
    el.addEventListener('click', () => app.speak(el.dataset.speak));
  });

  body.querySelectorAll('[data-test-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drill = CONTRAST_DRILLS.find((x) => x.id === btn.dataset.testContrast);
      const target = Math.random() < 0.5 ? 'a' : 'b';
      contrastQuiz = { id: drill.id, target, result: null };
      renderContrastTab(body, app);
      app.speak(drill[target].hanzi);
    });
  });

  body.querySelectorAll('[data-replay-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drill = CONTRAST_DRILLS.find((x) => x.id === btn.dataset.replayContrast);
      if (contrastQuiz) app.speak(drill[contrastQuiz.target].hanzi);
    });
  });

  body.querySelectorAll('[data-guess-contrast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!contrastQuiz) return;
      const isRight = btn.dataset.guessContrast === contrastQuiz.target;
      contrastQuiz.result = isRight ? 'ok' : 'err';
      playFeedbackChime(isRight);
      recordActivity(app.state, 'pinyin', 1);
      renderContrastTab(body, app);
    });
  });
}
