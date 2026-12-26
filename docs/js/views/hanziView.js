// Hanzi Radicals Explorer, Smart Typing Lab (defaults to studied lessons, no mobile autofocus) & Safe Phrasebook
import { HANZI_RADICALS } from '../data/hanziRadicals.js';
import { ALL_LESSONS } from '../data/curriculumIndex.js';
import { normalizePinyin, formatTonePinyinHTML } from '../engine/srs.js';
import { escapeHTML } from '../lang/zhPack.js';
import { playFeedbackChime } from '../engine/toneAudio.js';
import { recordActivity, saveState } from '../engine/storage.js';

let activeTab = 'typing'; // 'typing' | 'radicals' | 'phrasebook'
let typingAllLessons = false;
let typingQueue = [];
let typingIdx = 0;
let typingFeedback = null;
let searchQuery = '';

export function setHanziTab(tab) {
  if (['typing', 'radicals', 'phrasebook'].includes(tab)) activeTab = tab;
}

function buildTypingPool(app) {
  const completed = app.state.progress.completedLessons || [];
  let sourceLessons;
  if (typingAllLessons) {
    sourceLessons = ALL_LESSONS;
  } else if (completed.length > 0) {
    // Studied lessons + next lesson
    const maxOrder = Math.max(3, ...ALL_LESSONS.filter((l) => completed.includes(l.id)).map((l) => l.order + 1));
    sourceLessons = ALL_LESSONS.filter((l) => l.order <= maxOrder);
  } else {
    // Beginners start with Lessons 1–3 vocab so they aren't hit by Lesson 20 on Day 1!
    sourceLessons = ALL_LESSONS.slice(0, 3);
  }

  const items = [];
  for (const l of sourceLessons) {
    for (const v of l.vocab) {
      if (v.text.includes('/') || v.text.includes('...') || v.text.includes('一到十')) continue;
      items.push({ ...v, lessonTitle: `${l.order}. ${l.title}` });
    }
  }
  return items.sort(() => Math.random() - 0.5);
}

export function renderHanziView(container, app) {
  container.innerHTML = `
    <div class="page-header" style="margin-bottom:14px;">
      <h1>⌨️ ตัวอักษรจีน & ฝึกพิมพ์แชท</h1>
      <p>เข้าใจ 20 หมวดนำตัวอักษร + ฝึกพิมพ์พินอินแบบแชทจริง และค้นหาคลังคำศัพท์ได้ทันที</p>
    </div>

    <div class="tabs tabs-scroll" style="margin-bottom:16px;">
      <button class="tab-btn ${activeTab === 'typing' ? 'active' : ''}" data-htab="typing">⌨️ ฝึกพิมพ์พินอินแชท</button>
      <button class="tab-btn ${activeTab === 'radicals' ? 'active' : ''}" data-htab="radicals">🧩 20 หมวดนำตัวอักษร</button>
      <button class="tab-btn ${activeTab === 'phrasebook' ? 'active' : ''}" data-htab="phrasebook">📚 คลังคำศัพท์ & ประโยค</button>
    </div>

    <div id="hanzi-body"></div>
  `;

  container.querySelectorAll('[data-htab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.htab;
      app.setHashSilently(`hanzi/${activeTab}`);
      renderHanziView(container, app);
    });
  });

  const body = container.querySelector('#hanzi-body');
  if (activeTab === 'typing') renderTypingTab(body, app);
  else if (activeTab === 'radicals') renderRadicalsTab(body, app);
  else renderPhrasebookTab(body, app);
}

function renderTypingTab(body, app) {
  if (typingQueue.length === 0) typingQueue = buildTypingPool(app);
  const current = typingQueue[typingIdx % typingQueue.length];
  const expectedNorm = normalizePinyin(current.reading);
  const isDesktopPointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;

  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <span class="pill pill-indigo">พิมพ์ถูกสะสม: ${app.state.progress.typingCorrect || 0} คำ</span>
        <label class="pill" style="cursor:pointer; display:inline-flex; align-items:center; gap:5px;">
          <input type="checkbox" id="toggle-typing-all" ${typingAllLessons ? 'checked' : ''} style="accent-color:var(--primary);" />
          <span>สุ่มครบ ${ALL_LESSONS.length} บท</span>
        </label>
      </div>

      <div style="font-size:12.5px; color:var(--ink-muted); margin-bottom:6px;">
        จากบท: ${current.lessonTitle} · พิมพ์พินอินติดกันไม่ต้องใส่วรรณยุกต์ (สำหรับ <code>ü</code> พิมพ์ <code>v</code>)
      </div>

      <div class="hanzi-lg" style="font-size:44px; margin:10px 0;">${current.text}</div>
      <div style="font-size:18px; font-weight:700; margin-bottom:10px;">${current.meaning}</div>
      <button class="speak-btn" id="type-speak-btn" style="margin-bottom:16px;">🔊 ฟังเสียงคำใบ้</button>

      <form id="typing-form" style="max-width:380px; margin:0 auto;">
        <input
          type="text"
          id="pinyin-input"
          class="text-input"
          placeholder="พิมพ์พินอินที่นี่ (เช่น nihao)"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          style="text-align:center; font-size:19px;"
        />
        <div style="display:flex; gap:8px; justify-content:center; margin-top:12px;">
          <button type="submit" class="btn btn-primary">ตรวจคำตอบ</button>
          <button type="button" class="btn btn-outline" id="type-skip-btn">ข้าม / ดูเฉลย</button>
        </div>
      </form>

      ${
        typingFeedback
          ? `<div class="${typingFeedback.ok ? 'feedback-ok' : 'feedback-err'}" style="margin-top:14px;">${typingFeedback.text}</div>`
          : ''
      }
    </div>
  `;

  body.querySelector('#toggle-typing-all').addEventListener('change', (e) => {
    typingAllLessons = e.target.checked;
    typingQueue = buildTypingPool(app);
    typingIdx = 0;
    typingFeedback = null;
    renderTypingTab(body, app);
  });

  body.querySelector('#type-speak-btn').addEventListener('click', () => app.speak(current.text));

  const input = body.querySelector('#pinyin-input');
  // Focus automatically ONLY on desktop (fine pointer), never pop up mobile keyboard unexpectedly
  if (isDesktopPointer) {
    setTimeout(() => input?.focus(), 20);
  }

  body.querySelector('#typing-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = normalizePinyin(input.value);
    if (!typed) return;

    if (typed === expectedNorm) {
      playFeedbackChime(true);
      app.speak(current.text);
      app.state.progress.typingCorrect = (app.state.progress.typingCorrect || 0) + 1;
      recordActivity(app.state, 'practice', 1, { countsForStreak: true });
      saveState(app.state);
      typingFeedback = { ok: true, text: `✓ ถูกต้อง! ${current.text} = ${current.reading} (${current.meaning})` };
      typingIdx++;
      renderTypingTab(body, app);
    } else {
      playFeedbackChime(false);
      typingFeedback = {
        ok: false,
        text: `✗ คุณพิมพ์ "${escapeHTML(input.value)}" — ลองอีกครั้งนะครับ! คำใบ้ขึ้นต้นด้วย "${expectedNorm.slice(0, 2)}..."`,
      };
      renderTypingTab(body, app);
    }
  });

  body.querySelector('#type-skip-btn').addEventListener('click', () => {
    app.speak(current.text);
    typingFeedback = {
      ok: false,
      text: `เฉลย: ${current.text} พิมพ์ว่า "${expectedNorm}" (${current.reading})`,
    };
    typingIdx++;
    renderTypingTab(body, app);
  });
}

function renderRadicalsTab(body, app) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:14px;">
      <strong>🧩 จำ 20 หมวดนำหลัก = เดาความหมายตัวอักษรจีนใหม่ได้เร็วขึ้น 5 เท่า</strong>
      <p style="margin:4px 0 0; font-size:13.5px; color:var(--ink-muted);">
        ตัวอักษรจีนกว่า 80% ประกอบจากหมวดนำความหมาย (Radical) แตะคำตัวอย่างเพื่อฟังเสียงได้เลยครับ
      </p>
    </div>

    <div class="grid-3">
      ${HANZI_RADICALS.map((r) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-size:28px; font-weight:700; color:var(--primary); font-family:'Noto Sans SC',sans-serif; white-space:nowrap;">${r.radical}</span>
            <span class="pill">รากคำ: ${r.base} (${r.pinyin})</span>
          </div>
          <div style="font-size:15.5px; font-weight:700; margin-top:6px;">ความหมาย: ${r.meaning}</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin:10px 0;">
            ${r.examples.map((ex) => {
              const ch = ex.split(' ')[0];
              return `<button class="speak-btn" data-speak="${ch}" style="font-size:12.5px;">${ex}</button>`;
            }).join('')}
          </div>
          <div class="cue-line">💡 ${r.tip}</div>
        </div>
      `).join('')}
    </div>
  `;

  body.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.speak));
  });
}

function renderPhrasebookTab(body, app) {
  const allItems = [];
  for (const lesson of ALL_LESSONS) {
    for (const v of lesson.vocab) {
      allItems.push({ ...v, lessonTitle: `${lesson.order}. ${lesson.title}`, kind: 'ศัพท์' });
    }
    for (const d of lesson.dialogue) {
      allItems.push({ ...d, lessonTitle: `${lesson.order}. ${lesson.title}`, kind: 'ประโยค' });
    }
  }

  body.innerHTML = `
    <div style="margin-bottom:14px; display:flex; gap:10px; align-items:center;">
      <input
        type="text"
        id="phrase-search"
        class="text-input"
        placeholder="ค้นหาคำไทย, พินอิน หรือตัวจีน... (เช่น ราคา, อาหาร, wifi, xiexie)"
        value="${escapeHTML(searchQuery)}"
      />
      <button class="btn btn-outline btn-sm" id="clear-phrase-search" style="${searchQuery ? '' : 'display:none;'}">ล้างคำค้น</button>
    </div>
    <div id="phrasebook-results"></div>
  `;

  const resultsBox = body.querySelector('#phrasebook-results');
  const clearBtn = body.querySelector('#clear-phrase-search');
  const searchInput = body.querySelector('#phrase-search');

  const renderResults = () => {
    const q = searchQuery.trim().toLowerCase();
    const safeQ = escapeHTML(searchQuery.trim());
    const normQ = normalizePinyin(q);
    const filtered = q
      ? allItems.filter(
          (it) =>
            it.text.includes(q) ||
            (normQ && normalizePinyin(it.reading).includes(normQ)) ||
            it.meaning.toLowerCase().includes(q) ||
            (it.pronunciationHint || '').toLowerCase().includes(q)
        )
      : allItems.slice(0, 40);

    clearBtn.style.display = searchQuery ? '' : 'none';
    resultsBox.innerHTML = `
      <div style="font-size:13px; color:var(--ink-muted); margin-bottom:10px;">
        ${q ? `พบ ${filtered.length} รายการสำหรับ "${safeQ}"` : `แสดง 40 รายการแรกจากทั้งหมด ${allItems.length} รายการ`}
      </div>
      ${
        filtered.length === 0
          ? `<div class="card-soft" style="text-align:center; padding:26px;">ไม่พบคำว่า "${safeQ}" ในคลังบทเรียน ลองค้นด้วยคำสั้นลง เช่น "อาหาร", "ราคา", "รถไฟ" หรือ "wechat"</div>`
          : `<div style="display:flex; flex-direction:column; gap:10px;">
              ${filtered.slice(0, 60).map((it) => `
                <div class="card" style="padding:13px 15px; display:flex; justify-content:space-between; align-items:center; gap:12px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span class="pill ${it.kind === 'ประโยค' ? 'pill-indigo' : 'pill-primary'}">${it.kind}</span>
                      <span style="font-size:12px; color:var(--ink-muted);">${it.lessonTitle}</span>
                    </div>
                    <div style="font-size:19px; font-weight:700; margin-top:4px;">${it.text}</div>
                    ${app.state.settings.showPinyin ? `<div style="font-size:14px;">${formatTonePinyinHTML(it.reading, app.state.settings.toneColors)}</div>` : ''}
                    <div style="font-size:14px; color:var(--ink);">${it.meaning}</div>
                  </div>
                  <button class="speak-btn" data-speak="${it.text}">🔊 ฟัง</button>
                </div>
              `).join('')}
            </div>`
      }
    `;

    resultsBox.querySelectorAll('[data-speak]').forEach((btn) => {
      btn.addEventListener('click', () => app.speak(btn.dataset.speak));
    });
  };

  renderResults();

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderResults();
  });

  clearBtn.addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    renderResults();
    searchInput.focus();
  });
}
