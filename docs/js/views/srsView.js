// SRS Spaced Repetition View (SM-2) with 3 Active Recall Modes
import { ALL_LESSONS, STUDY_ITEM_MAP, getLessonItemIds } from '../data/curriculumIndex.js';
import { getDueCards, reviewCard, previewIntervalLabel, formatTonePinyinHTML } from '../engine/srs.js';
import { enrollLessonItemsInSRS, recordActivity, saveState } from '../engine/storage.js';
import { playFeedbackChime } from '../engine/toneAudio.js';

let srsMode = 'produce'; // 'produce' (ไทย→พูดจีน) | 'listen' (ฟัง→แปล) | 'read' (อ่านตัวจีน→แปล)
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
      app.speak(activeItem.hanzi);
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
    <div class="page-header" style="margin-bottom:14px;">
      <h1>🧠 ระบบทบทวนอัจฉริยะ (SRS — จำได้จริงระยะยาว)</h1>
      <p>ระบบคำนวณรอบทบทวนแบบ SM-2 อัตโนมัติ ทบทวนเฉพาะคำที่กำลังจะลืม เพื่อใช้เวลาน้อยที่สุดแต่จำได้แม่นที่สุด</p>
    </div>

    <div class="grid-3" style="margin-bottom:12px;">
      <div class="stat-card" style="padding:12px 16px;">
        <div class="stat-label">รอทบทวนตอนนี้</div>
        <div class="stat-value" style="color:var(--primary); font-size:22px;">${dueCards.length} ใบ</div>
      </div>
      <div class="stat-card" style="padding:12px 16px;">
        <div class="stat-label">การ์ดในคลังของคุณ</div>
        <div class="stat-value" style="font-size:22px;">${totalCards} ใบ</div>
      </div>
      <div class="stat-card" style="padding:12px 16px;">
        <div class="stat-label">จำแม่นระยะยาวแล้ว (≥6 วัน)</div>
        <div class="stat-value" style="color:var(--jade); font-size:22px;">${mastered} ใบ</div>
      </div>
    </div>

    <div class="tabs" style="margin-bottom:14px; padding-bottom:10px;">
      <button class="tab-btn ${srsMode === 'produce' ? 'active' : ''}" data-mode="produce">🗣️ ไทย → นึกพูดจีน (แนะนำ! ฝึกพูดคล่อง)</button>
      <button class="tab-btn ${srsMode === 'listen' ? 'active' : ''}" data-mode="listen">🎧 ฟังเสียงจีน → นึกความหมาย</button>
      <button class="tab-btn ${srsMode === 'read' ? 'active' : ''}" data-mode="read">📖 เห็นตัวจีน → อ่านออกเสียงและแปล</button>
    </div>

    <div id="srs-stage"></div>

    <div class="card" style="margin-top:26px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>📦 เพิ่มบทเรียนเข้าคิวทบทวน SRS ด้วยตัวเอง</strong>
          <div style="font-size:13px; color:var(--ink-muted);">ปกติเมื่อเรียนจบบท ระบบจะเพิ่มให้อัตโนมัติ หรือเลือกปลดล็อกบทที่อยากทบทวนเพิ่มตรงนี้ได้เลย</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <select id="enroll-lesson-select" class="text-input" style="width:auto; padding:7px 12px; font-size:14px;">
            ${ALL_LESSONS.map((l) => `<option value="${l.id}">บทที่ ${l.order}: ${l.title}</option>`).join('')}
          </select>
          <button class="btn btn-outline btn-sm" id="enroll-lesson-btn">+ เพิ่มบทนี้เข้า SRS</button>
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
    app.toast(added > 0 ? `เพิ่ม ${added} การ์ดจากบท "${lesson.title}" เข้าคิวทบทวนแล้ว!` : 'คำศัพท์บทนี้อยู่ในคลัง SRS ของคุณครบแล้ว');
    renderSrsView(container, app);
  });

  const stage = container.querySelector('#srs-stage');

  if (totalCards === 0) {
    stage.innerHTML = `
      <div class="srs-card">
        <div style="font-size:42px;">🌱</div>
        <h2 style="margin:8px 0;">ยังไม่มีการ์ดในคิวทบทวนครับ</h2>
        <p style="color:var(--ink-muted); max-width:460px; margin:0 auto 18px;">
          เมื่อคุณเริ่มเรียนบทที่ 1 หรือกดปุ่มด้านล่าง ระบบจะนำคำศัพท์และประโยคสำคัญเข้าสู่คิวทบทวนระยะยาวให้อัตโนมัติ
        </p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="quick-enroll-1">⚡ เริ่มโหลดคำศัพท์บทที่ 1 เข้า SRS เลย</button>
          <button class="btn btn-outline" id="go-lessons-btn">ไปเลือกดูบทเรียนก่อน</button>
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
    stage.innerHTML = `
      <div class="srs-card">
        <div style="font-size:46px;">🎉</div>
        <h2 style="margin:8px 0; color:var(--jade);">ทบทวนครบทั้งหมดสำหรับวันนี้แล้ว!</h2>
        <p style="color:var(--ink-muted);">ยอดเยี่ยมมากครับ สมองของคุณกำลังสร้างความจำระยะยาวอยู่ กลับไปเรียนบทใหม่หรือฝึกพูด Shadowing ต่อได้เลย</p>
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
      <div class="pill pill-primary" style="margin-bottom:12px;">${item.type === 'sentence' ? 'ประโยคสื่อสาร' : 'คำศัพท์'} · ลองพูดภาษาจีนออกเสียงดังๆ ก่อนดูเฉลย</div>
      <div style="font-size:26px; font-weight:700; margin:12px 0;">${item.meaning}</div>
    `;
  } else if (srsMode === 'listen') {
    promptHTML = `
      <div class="pill pill-indigo" style="margin-bottom:12px;">ฝึกหู · ฟังแล้วนึกความหมายและตัวจีน</div>
      <div style="margin:18px 0;">
        <button class="btn btn-primary" id="srs-listen-btn" style="padding:14px 28px; font-size:17px;">🔊 กดฟังเสียงจีน</button>
      </div>
    `;
  } else {
    promptHTML = `
      <div class="pill pill-jade" style="margin-bottom:12px;">ฝึกอ่านตัวจีน · ลองอ่านออกเสียงและแปล</div>
      <div class="hanzi-lg" style="margin:14px 0;">${item.hanzi}</div>
    `;
  }

  stage.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; font-size:13px; color:var(--ink-muted); margin-bottom:10px;">
        <span>เหลืออีก ${dueCards.length} ใบ</span>
        <span>จากบท: ${item.lessonTitle}</span>
      </div>

      ${promptHTML}

      ${
        !revealed
          ? `<button class="btn btn-primary" id="reveal-btn" style="margin-top:12px; min-width:200px;">👁️ ดูเฉลยและฟังเสียง <span class="kbd-hint" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Space</span></button>`
          : `
        <div style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">
          <div class="hanzi-lg">${item.hanzi}</div>
          <div class="pinyin-line" style="font-size:18px;">${formatTonePinyinHTML(item.pinyin, app.state.settings.toneColors)}</div>
          ${app.state.settings.showThaiPhonetic && item.thaiPhonetic ? `<div class="thai-phonetic">${item.thaiPhonetic}</div>` : ''}
          ${srsMode !== 'produce' ? `<div class="meaning-line" style="font-size:17px; font-weight:700; margin-top:6px;">${item.meaning}</div>` : ''}
          <div style="font-size:13px; color:var(--ink-muted); margin-top:6px;">💡 ${item.cue}</div>
          <div style="margin-top:10px;">
            <button class="speak-btn" id="srs-replay-btn">🔊 ฟังเสียงอีกครั้ง <span class="kbd-hint">R</span></button>
          </div>

          <div style="font-size:12.5px; color:var(--ink-muted); margin-top:12px;">คุณจำได้แม่นแค่ไหน? (กดคีย์ 1–4 ได้เลย)</div>
          <div class="srs-rating-grid">
            <button class="rate-btn rate-1" data-rate="1">1 · ลืม (Again)<span>${previewIntervalLabel(card, 1)}</span></button>
            <button class="rate-btn rate-2" data-rate="2">2 · นึกยาก (Hard)<span>${previewIntervalLabel(card, 2)}</span></button>
            <button class="rate-btn rate-3" data-rate="3">3 · จำได้ (Good)<span>${previewIntervalLabel(card, 3)}</span></button>
            <button class="rate-btn rate-4" data-rate="4">4 · ง่ายมาก (Easy)<span>${previewIntervalLabel(card, 4)}</span></button>
          </div>
        </div>
      `
      }
    </div>
  `;

  bindSrsShortcuts(container, app, item);

  if (srsMode === 'listen' && !revealed) {
    app.speak(item.hanzi);
  }

  stage.querySelector('#srs-listen-btn')?.addEventListener('click', () => app.speak(item.hanzi));
  stage.querySelector('#srs-replay-btn')?.addEventListener('click', () => app.speak(item.hanzi));

  stage.querySelector('#reveal-btn')?.addEventListener('click', () => {
    revealed = true;
    renderSrsView(container, app);
    app.speak(item.hanzi);
  });

  stage.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rating = Number(btn.dataset.rate);
      app.state.srsCards[card.id] = reviewCard(card, rating);
      app.state.progress.totalReviews = (app.state.progress.totalReviews || 0) + 1;
      recordActivity(app.state, 'reviews', 1);
      playFeedbackChime(rating >= 3);
      app.updateSrsBadge();
      revealed = false;
      renderSrsView(container, app);
    });
  });
}
