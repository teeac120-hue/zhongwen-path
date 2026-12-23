// Hanzi Radicals Explorer, Pinyin-to-Hanzi Chat Typing Simulator & Searchable Phrasebook
import { HANZI_RADICALS } from '../data/hanziRadicals.js';
import { ALL_LESSONS } from '../data/curriculumIndex.js';
import { normalizePinyin, formatTonePinyinHTML } from '../engine/srs.js';
import { playFeedbackChime } from '../engine/toneAudio.js';
import { saveState } from '../engine/storage.js';

let activeTab = 'typing'; // 'typing' | 'radicals' | 'phrasebook'
let typingQueue = [];
let typingIdx = 0;
let typingFeedback = null;
let searchQuery = '';

function buildTypingPool() {
  const items = [];
  for (const l of ALL_LESSONS) {
    for (const v of l.vocab) {
      // Skip compound slash vocab like "要 / 不要" for clean typing prompts
      if (v.hanzi.includes('/') || v.hanzi.includes('...') || v.hanzi.includes('一到十')) continue;
      items.push({ ...v, lessonTitle: l.title });
    }
  }
  return items.sort(() => Math.random() - 0.5);
}

export function renderHanziView(container, app) {
  container.innerHTML = `
    <div class="page-header">
      <h1>⌨️ ตัวอักษรจีน & ฝึกพิมพ์แชท (Hanzi & Pinyin Typing Lab)</h1>
      <p>ยุคนี้คนจีนสื่อสารผ่านการพิมพ์พินอิน 99% แค่เข้าใจ "หมวดนำตัวอักษร" + ฝึกพิมพ์พินอิน คุณจะอ่านและแชท WeChat ได้เร็วขึ้นหลายเท่า!</p>
    </div>

    <div class="tabs">
      <button class="tab-btn ${activeTab === 'typing' ? 'active' : ''}" data-htab="typing">⌨️ ฝึกพิมพ์พินอินแชท (ไม่ต้องใส่วรรณยุกต์)</button>
      <button class="tab-btn ${activeTab === 'radicals' ? 'active' : ''}" data-htab="radicals">🧩 20 หมวดนำตัวอักษร (เดาความหมายได้ทันที)</button>
      <button class="tab-btn ${activeTab === 'phrasebook' ? 'active' : ''}" data-htab="phrasebook">📚 คลังประโยคและคำศัพท์ทั้งหมด (ค้นหาได้)</button>
    </div>

    <div id="hanzi-body"></div>
  `;

  container.querySelectorAll('[data-htab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.htab;
      renderHanziView(container, app);
    });
  });

  const body = container.querySelector('#hanzi-body');
  if (activeTab === 'typing') renderTypingTab(body, app);
  else if (activeTab === 'radicals') renderRadicalsTab(body, app);
  else renderPhrasebookTab(body, app);
}

function renderTypingTab(body, app) {
  if (typingQueue.length === 0) typingQueue = buildTypingPool();
  const current = typingQueue[typingIdx % typingQueue.length];
  const expectedNorm = normalizePinyin(current.pinyin);

  body.innerHTML = `
    <div class="srs-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span class="pill pill-indigo">พิมพ์ถูกสะสม: ${app.state.progress.typingCorrect || 0} คำ</span>
        <span style="font-size:12.5px; color:var(--ink-muted);">จากบท: ${current.lessonTitle}</span>
      </div>

      <p style="font-size:14px; color:var(--ink-muted); margin-bottom:6px;">
        พิมพ์พินอินของคำนี้ (ไม่ต้องใส่วรรณยุกต์ และพิมพ์ติดกันได้เลย เช่น <code>nihao</code>, <code>xiexie</code> สำหรับ <code>ü</code> พิมพ์ <code>v</code>):
      </p>

      <div class="hanzi-lg" style="font-size:44px; margin:12px 0;">${current.hanzi}</div>
      <div style="font-size:18px; font-weight:700; margin-bottom:10px;">${current.meaning}</div>
      <button class="speak-btn" id="type-speak-btn" style="margin-bottom:18px;">🔊 ฟังเสียงคำใบ้</button>

      <form id="typing-form" style="max-width:380px; margin:0 auto;">
        <input
          type="text"
          id="pinyin-input"
          class="text-input"
          placeholder="พิมพ์พินอินที่นี่แล้วกด Enter..."
          autocomplete="off"
          style="text-align:center; font-size:20px;"
          autofocus
        />
        <div style="display:flex; gap:8px; justify-content:center; margin-top:12px;">
          <button type="submit" class="btn btn-primary">ตรวจคำตอบ</button>
          <button type="button" class="btn btn-outline" id="type-skip-btn">ข้าม / ดูเฉลย</button>
        </div>
      </form>

      ${
        typingFeedback
          ? `<div class="${typingFeedback.ok ? 'feedback-ok' : 'feedback-err'}" style="margin-top:16px;">${typingFeedback.text}</div>`
          : ''
      }
    </div>
  `;

  body.querySelector('#type-speak-btn').addEventListener('click', () => app.speak(current.hanzi));

  const input = body.querySelector('#pinyin-input');
  setTimeout(() => input?.focus(), 20);

  body.querySelector('#typing-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = normalizePinyin(input.value);
    if (!typed) return;

    if (typed === expectedNorm) {
      playFeedbackChime(true);
      app.speak(current.hanzi);
      app.state.progress.typingCorrect = (app.state.progress.typingCorrect || 0) + 1;
      saveState(app.state);
      typingFeedback = { ok: true, text: `✓ ถูกต้อง! ${current.hanzi} = ${current.pinyin} (${current.meaning})` };
      typingIdx++;
      renderTypingTab(body, app);
    } else {
      playFeedbackChime(false);
      typingFeedback = {
        ok: false,
        text: `✗ คุณพิมพ์ "${input.value}" — ลองอีกครั้งนะครับ! คำใบ้ขึ้นต้นด้วย "${expectedNorm.slice(0, 2)}..."`,
      };
      renderTypingTab(body, app);
    }
  });

  body.querySelector('#type-skip-btn').addEventListener('click', () => {
    app.speak(current.hanzi);
    typingFeedback = {
      ok: false,
      text: `เฉลย: ${current.hanzi} พิมพ์ว่า "${expectedNorm}" (${current.pinyin})`,
    };
    typingIdx++;
    renderTypingTab(body, app);
  });
}

function renderRadicalsTab(body, app) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:16px;">
      <strong>🧩 ความลับของการอ่านตัวอักษรจีนโดยไม่ต้องท่องแบบนกแก้วนกขุนทอง</strong>
      <p style="margin:4px 0 0; font-size:14px; color:var(--ink-muted);">
        ตัวอักษรจีนกว่า 80% ประกอบจาก <strong>"หมวดนำความหมาย (Radical)"</strong> + ส่วนบอกเสียง แค่จำ 20 หมวดนำหลักนี้ได้ เวลาเจอตัวจีนใหม่ๆ คุณจะเดาได้ทันทีว่ามันเกี่ยวกับน้ำ อาหาร คน คำพูด หรือเงิน!
      </p>
    </div>

    <div class="grid-3">
      ${HANZI_RADICALS.map((r) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-size:28px; font-weight:700; color:var(--primary); font-family:'Noto Sans SC',sans-serif; white-space:nowrap;">${r.radical}</span>
            <span class="pill">รากคำ: ${r.base} (${r.pinyin})</span>
          </div>
          <div style="font-size:16px; font-weight:700; margin-top:6px;">ความหมาย: ${r.meaning}</div>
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

  // Render search input ONCE so Thai/Chinese IME composition never breaks on keystrokes
  body.innerHTML = `
    <div style="margin-bottom:14px; display:flex; gap:10px; align-items:center;">
      <input
        type="text"
        id="phrase-search"
        class="text-input"
        placeholder="ค้นหาคำไทย, พินอิน หรือตัวจีน... (เช่น สั่งอาหาร, ต่อราคา, wifi, 发货, xiexie)"
        value="${searchQuery.replace(/"/g, '&quot;')}"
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
    const normQ = normalizePinyin(q);
    const filtered = q
      ? allItems.filter(
          (it) =>
            it.hanzi.includes(q) ||
            (normQ && normalizePinyin(it.pinyin).includes(normQ)) ||
            it.meaning.toLowerCase().includes(q) ||
            (it.thaiPhonetic || '').toLowerCase().includes(q)
        )
      : allItems.slice(0, 40);

    clearBtn.style.display = searchQuery ? '' : 'none';
    resultsBox.innerHTML = `
      <div style="font-size:13px; color:var(--ink-muted); margin-bottom:12px;">
        ${q ? `พบ ${filtered.length} รายการสำหรับ "${searchQuery}"` : `แสดง 40 รายการแรกจากทั้งหมด ${allItems.length} รายการ (พิมพ์ค้นหาด้านบนเพื่อดูคำที่ต้องการ)`}
      </div>
      ${
        filtered.length === 0
          ? `<div class="card-soft" style="text-align:center; padding:28px;">ไม่พบคำว่า "${searchQuery}" ในคลังบทเรียน ลองค้นด้วยคำสั้นลง เช่น "อาหาร", "ราคา", "รถไฟ" หรือ "wechat"</div>`
          : `<div style="display:flex; flex-direction:column; gap:10px;">
              ${filtered.slice(0, 60).map((it) => `
                <div class="card" style="padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:12px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span class="pill ${it.kind === 'ประโยค' ? 'pill-indigo' : 'pill-primary'}">${it.kind}</span>
                      <span style="font-size:12px; color:var(--ink-muted);">${it.lessonTitle}</span>
                    </div>
                    <div style="font-size:19px; font-weight:700; margin-top:4px;">${it.hanzi}</div>
                    ${app.state.settings.showPinyin ? `<div style="font-size:14px;">${formatTonePinyinHTML(it.pinyin, app.state.settings.toneColors)}</div>` : ''}
                    <div style="font-size:14.5px; color:var(--ink);">${it.meaning}</div>
                  </div>
                  <button class="speak-btn" data-speak="${it.hanzi}">🔊 ฟัง</button>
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
