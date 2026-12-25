// SRS Spaced Repetition View (SM-2) — language-agnostic universal fields + touch-friendly controls
import { ALL_LESSONS, STUDY_ITEM_MAP, getLessonItemIds } from '../data/curriculumIndex.js';
import { getDueCards, reviewCard, previewIntervalLabel, formatTonePinyinHTML } from '../engine/srs.js';
import { enrollLessonItemsInSRS, recordActivity, saveState } from '../engine/storage.js';
import { playFeedbackChime } from '../engine/toneAudio.js';

let srsMode = 'produce'; // 'produce' | 'listen' | 'read'
let revealed = false;
let keyHandlerBound = null;

function bindSrsShortcuts(container, app, activeItem) {
  if (keyHandlerBound) {
    window.removeEventListener('keydown', keyHandlerBound);
    keyHandlerBound = null;
  }
  if (!activeItem) return;

  keyHandlerBound = (e) => {
    if (app.route !== 'srs') {
      window.removeEventListener('keydown', keyHandlerBound);
      keyHandlerBound = null;
      return;
    }
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.code === 'Space' && !revealed) {
      e.preventDefault();
      container.querySelector('#reveal-btn')?.click();
    } else if (e.key.toLowerCase() === 'r') {
      app.speak(activeItem.text);
    } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
      container.querySelector(`[data-rate="${e.key}"]`)?.click();
    }
  };
  window.addEventListener('keydown', keyHandlerBound);
}

export function renderSrsView(container, app) {
  const dueCards = getDueCards(app.state.srsCards);
  const totalCards = Object.keys(app.state.srsCards).length;
  const mastered = Object.values(app.state.srsCards).filter((c) => c.interval >= 6).length;

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:12px;">
      <h1>🧠 ทบทวนจำระยะยาว (SRS)</h1>
      <p>ระบบ SM-2 คำนวณรอบทบทวนอัตโนมัติ เฉพาะคำที่กำลังจะลืม</p>
    </div>

    <div class="grid-3" style="margin-bottom:12px;">
      <div class="stat-card" style="padding:11px 14px;">
        <div class="stat-label">รอทบทวนตอนนี้</div>
        <div class="stat-value" style="color:var(--primary); font-size:21px;">${dueCards.length} ใบ</div>
      </div>
      <div class="stat-card" style="padding:11px 14px;">
        <div class="stat-label">การ์ดในคลัง</div>
        <div class="stat-value" style="font-size:21px;">${totalCards} ใบ</div>
      </div>
      <div class="stat-card" style="padding:11px 14px;">
        <div class="stat-label">จำแม่นแล้ว (≥6 วัน)</div>
        <div class="stat-value" style="color:var(--jade); font-size:21px;">${mastered} ใบ</div>
      </div>
    </div>

    <div class="tabs tabs-scroll" style="margin-bottom:14px;">
      <button class="tab-btn ${srsMode === 'produce' ? 'active' : ''}" data-mode="produce">🗣️ ไทย → พูดจีน</button>
      <button class="tab-btn ${srsMode === 'listen' ? 'active' : ''}" data-mode="listen">🎧 ฟัง → แปล</button>
      <button class="tab-btn ${srsMode === 'read' ? 'active' : ''}" data-mode="read">📖 อ่านตัวจีน → แปล</button>
    </div>

    <div id="srs-stage"></div>

    <div class="card" style="margin-top:22px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>📦 เพิ่มบทเรียนเข้าคิวทบทวน SRS เอง</strong>
          <div style="font-size:13px; color:var(--ink-muted);">ปกติเมื่อผ่านบทระบบจะเพิ่มให้อัตโนมัติ หรือเลือกปลดล็อกบทเพิ่มตรงนี้ได้เลย</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <select id="enroll-lesson-select" class="text-input" style="width:auto; max-width:100%; padding:7px 12px; font-size:14px;">
            ${ALL_LESSONS.map((l) => `<option value="${l.id}">บทที่ ${l.order}: ${l.title}</option>`).join('')}
          </select>
          <button class="btn btn-outline btn-sm" id="enroll-lesson-btn">+ เพิ่มบทนี้</button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      srsMode = btn.dataset.mode;
      revealed = false;
      renderSrsView(container, app);
    });
  });

  container.querySelector('#enroll-lesson-btn').addEventListener('click', () => {
    const lid = container.querySelector('#enroll-lesson-select').value;
    const lesson = ALL_LESSONS.find((l) => l.id === lid);
    if (!lesson) return;
    const added = enrollLessonItemsInSRS(app.state, getLessonItemIds(lesson));
    app.updateSrsBadge();
    app.toast(added > 0 ? `เพิ่ม ${added} การ์ดจากบท "${lesson.title}" เข้าคิวทบทวนแล้ว!` : 'คำศัพท์บทนี้อยู่ในคลัง SRS ครบแล้ว');
    renderSrsView(container, app);
  });

  const stage = container.querySelector('#srs-stage');

  if (totalCards === 0) {
    bindSrsShortcuts(container, app, null);
    stage.innerHTML = `
      <div class="srs-card">
        <div style="font-size:40px;">🌱</div>
        <h2 style="margin:8px 0;">ยังไม่มีการ์ดในคิวทบทวนครับ</h2>
        <p style="color:var(--ink-muted); max-width:440px; margin:0 auto 16px;">
          เมื่อคุณผ่านบทที่ 1 หรือกดปุ่มด้านล่าง ระบบจะนำคำศัพท์และประโยคของบทเข้าคิวทบทวนอัตโนมัติ
        </p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="quick-enroll-1">⚡ โหลดคำศัพท์บทที่ 1 เข้า SRS เลย</button>
          <button class="btn btn-outline" id="go-lessons-btn">ไปดูบทเรียนก่อน</button>
        </div>
      </div>
    `;
    stage.querySelector('#quick-enroll-1').addEventListener('click', () => {
      enrollLessonItemsInSRS(app.state, getLessonItemIds(ALL_LESSONS[0]));
      app.updateSrsBadge();
      renderSrsView(container, app);
    });
    stage.querySelector('#go-lessons-btn').addEventListener('click', () => app.navigate('curriculum'));
    return;
  }

  if (dueCards.length === 0) {
    bindSrsShortcuts(container, app, null);
    stage.innerHTML = `
      <div class="srs-card">
        <div style="font-size:44px;">🎉</div>
        <h2 style="margin:8px 0; color:var(--jade);">ทบทวนครบหมดแล้วสำหรับวันนี้!</h2>
        <p style="color:var(--ink-muted);">ยอดเยี่ยมมากครับ กลับไปเรียนบทใหม่หรือฝึกพูด Shadowing ต่อได้เลย</p>
        <button class="btn btn-primary" id="go-next-lesson" style="margin-top:12px;">ไปเรียนบทสนทนาต่อ →</button>
      </div>
    `;
    stage.querySelector('#go-next-lesson').addEventListener('click', () => app.navigate('curriculum'));
    return;
  }

  const card = dueCards[0];
  const item = STUDY_ITEM_MAP.get(card.id);
  if (!item) {
    delete app.state.srsCards[card.id];
    saveState(app.state);
    renderSrsView(container, app);
    return;
  }

  let promptHTML = '';
  if (srsMode === 'produce') {
    promptHTML = `
      <div class="pill pill-primary" style="margin-bottom:10px;">${item.type === 'sentence' ? 'ประโยคสื่อสาร' : 'คำศัพท์'} · ลองพูดภาษาจีนดังๆ ก่อนดูเฉลย</div>
      <div style="font-size:24px; font-weight:700; margin:10px 0;">${item.meaning}</div>
    `;
  } else if (srsMode === 'listen') {
    promptHTML = `
      <div class="pill pill-indigo" style="margin-bottom:10px;">ฝึกหู · ฟังแล้วนึกความหมาย</div>
      <div style="margin:14px 0;">
        <button class="btn btn-primary" id="srs-listen-btn" style="padding:13px 26px; font-size:16.5px;">🔊 กดฟังเสียงจีน</button>
      </div>
    `;
  } else {
    promptHTML = `
      <div class="pill pill-jade" style="margin-bottom:10px;">ฝึกอ่านตัวจีน · ลองอ่านออกเสียงและแปล</div>
      <div class="hanzi-lg" style="margin:12px 0;">${item.text}</div>
    `;
  }

  stage.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; font-size:12.5px; color:var(--ink-muted); margin-bottom:10px;">
        <span>เหลืออีก ${dueCards.length} ใบ</span>
        <span>${item.lessonTitle}</span>
      </div>

      ${promptHTML}

      ${
        !revealed
          ? `<button class="btn btn-primary" id="reveal-btn" style="margin-top:10px; min-width:200px;">👁️ ดูเฉลยและฟังเสียง <span class="kbd-hint" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Space</span></button>`
          : `
        <div style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">
          <div class="hanzi-lg">${item.text}</div>
          <div class="pinyin-line" style="font-size:18px;">${formatTonePinyinHTML(item.reading, app.state.settings.toneColors)}</div>
          ${app.state.settings.showThaiPhonetic && item.pronunciationHint ? `<div class="thai-phonetic">${item.pronunciationHint}</div>` : ''}
          ${srsMode !== 'produce' ? `<div class="meaning-line" style="font-size:17px; font-weight:700; margin-top:6px;">${item.meaning}</div>` : ''}
          <div style="font-size:13px; color:var(--ink-muted); margin-top:6px;">💡 ${item.note}</div>
          <div style="margin-top:10px;">
            <button class="speak-btn" id="srs-replay-btn">🔊 ฟังเสียงอีกครั้ง <span class="kbd-hint">R</span></button>
          </div>

          <div style="font-size:12.5px; color:var(--ink-muted); margin-top:12px;">คุณจำได้แม่นแค่ไหน?</div>
          <div class="srs-rating-grid">
            <button class="rate-btn rate-1" data-rate="1">1 · ลืม<span>${previewIntervalLabel(card, 1)}</span></button>
            <button class="rate-btn rate-2" data-rate="2">2 · นึกยาก<span>${previewIntervalLabel(card, 2)}</span></button>
            <button class="rate-btn rate-3" data-rate="3">3 · จำได้<span>${previewIntervalLabel(card, 3)}</span></button>
            <button class="rate-btn rate-4" data-rate="4">4 · ง่ายมาก<span>${previewIntervalLabel(card, 4)}</span></button>
          </div>
        </div>
      `
      }
    </div>
  `;

  bindSrsShortcuts(container, app, item);

  if (srsMode === 'listen' && !revealed) {
    app.speak(item.text);
  }

  stage.querySelector('#srs-listen-btn')?.addEventListener('click', () => app.speak(item.text));
  stage.querySelector('#srs-replay-btn')?.addEventListener('click', () => app.speak(item.text));

  stage.querySelector('#reveal-btn')?.addEventListener('click', () => {
    revealed = true;
    renderSrsView(container, app);
    app.speak(item.text);
  });

  stage.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rating = Number(btn.dataset.rate);
      app.state.srsCards[card.id] = reviewCard(card, rating);
      app.state.progress.totalReviews = (app.state.progress.totalReviews || 0) + 1;
      recordActivity(app.state, 'reviews', 1, { countsForStreak: true });
      playFeedbackChime(rating >= 3);
      app.updateSrsBadge();
      revealed = false;
      renderSrsView(container, app);
    });
  });
}
