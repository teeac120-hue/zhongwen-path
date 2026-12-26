// Immersion View: Graded Mini-Stories (Comprehensible Input) + Live Unscripted Roleplay Simulator
import { MINI_STORIES, LIVE_ROLEPLAYS } from '../data/immersionData.js';
import { formatTonePinyinHTML, normalizePinyin } from '../engine/srs.js';
import { escapeHTML } from '../lang/zhPack.js';
import { speechEngine } from '../engine/speech.js';
import { playFeedbackChime } from '../engine/toneAudio.js';
import { recordActivity, saveState } from '../engine/storage.js';

let activeTab = 'stories'; // 'stories' | 'roleplay'
let activeStoryId = null;
let storyHideMeaning = true; // Default hidden to encourage true listening first!
let storyHidePinyin = false;
let isPlayingStory = false;
let speakingSentIdx = -1;
let storyAnswers = {}; // { [qIdx]: choiceIdx }
let storySubmitted = false;

let activeRoleplayId = null;
let rpTurnIdx = 0;
let rpHistory = []; // [{ turnIdx, userText, matched, showSamples }]
let rpListening = false;
let rpRecording = false;
let rpLastAudioUrl = null;
let rpDraftInput = '';

export function setImmersionTab(tab) {
  if (tab === 'stories' || tab === 'roleplay') activeTab = tab;
}

function getCompletedStories(app) {
  if (!Array.isArray(app.state.progress.completedStories)) app.state.progress.completedStories = [];
  return app.state.progress.completedStories;
}

function getCompletedRoleplays(app) {
  if (!Array.isArray(app.state.progress.completedRoleplays)) app.state.progress.completedRoleplays = [];
  return app.state.progress.completedRoleplays;
}

export function renderImmersionView(container, app) {
  if (activeTab === 'stories' && activeStoryId) {
    const story = MINI_STORIES.find((s) => s.id === activeStoryId);
    if (story) {
      renderStoryPlayer(container, app, story);
      return;
    }
  }
  if (activeTab === 'roleplay' && activeRoleplayId) {
    const rp = LIVE_ROLEPLAYS.find((r) => r.id === activeRoleplayId);
    if (rp) {
      renderRoleplaySimulator(container, app, rp);
      return;
    }
  }

  const doneStories = getCompletedStories(app);
  const doneRps = getCompletedRoleplays(app);

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:14px;">
      <h1>🎧 ฝึกฟังเรื่องสั้น & โต้ตอบนอกสคริปต์</h1>
      <p>ก้าวข้ามจากการท่องทีละประโยค สู่การ <strong>ฟังเรื่องยาวต่อเนื่องเข้าใจ</strong> และ <strong>คิดคำพูดตอบโต้สดเองโดยไม่ดูสคริปต์</strong></p>
    </div>

    <div class="tabs tabs-scroll" style="margin-bottom:16px;">
      <button class="tab-btn ${activeTab === 'stories' ? 'active' : ''}" data-itab="stories">📖 เรื่องสั้นฝึกฟัง (${doneStories.length}/${MINI_STORIES.length})</button>
      <button class="tab-btn ${activeTab === 'roleplay' ? 'active' : ''}" data-itab="roleplay">🗣️ จำลองโต้ตอบสด (${doneRps.length}/${LIVE_ROLEPLAYS.length})</button>
    </div>

    <div id="immersion-body"></div>
  `;

  container.querySelectorAll('[data-itab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      speechEngine.cancelSequence();
      activeTab = btn.dataset.itab;
      activeStoryId = null;
      activeRoleplayId = null;
      app.setHashSilently(`immersion/${activeTab}`);
      renderImmersionView(container, app);
    });
  });

  const body = container.querySelector('#immersion-body');
  if (activeTab === 'stories') renderStoryList(body, container, app, doneStories);
  else renderRoleplayList(body, container, app, doneRps);
}

// ============================================================
// MODE 1: GRADED MINI-STORIES
// ============================================================
function renderStoryList(body, container, app, doneStories) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:14px; font-size:13.5px;">
      💡 <strong>วิธีฝึกให้หูเทพ:</strong> กดฟังเรื่องสั้นรวดเดียวโดย <em>ซ่อนคำแปลไทยไว้ก่อน</em> เพื่อจับใจความรวม จากนั้นค่อยเปิดเช็กทีละประโยคและตอบคำถาม 3 ข้อท้ายเรื่องครับ
    </div>
    <div class="grid-2">
      ${MINI_STORIES.map((s, i) => {
        const done = doneStories.includes(s.id);
        return `
          <div class="lesson-card ${done ? 'completed' : ''}" data-open-story="${s.id}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="pill pill-indigo">${s.level}</span>
              ${done ? '<span class="pill pill-jade">✓ ฟังผ่านแล้ว</span>' : `<span class="pill">${s.track}</span>`}
            </div>
            <div style="font-size:16.5px; font-weight:700;">เรื่องที่ ${i + 1}: ${s.title}</div>
            <div style="font-size:13.5px; color:var(--ink-muted);">${s.subtitle}</div>
            <div style="font-size:12px; color:var(--ink-muted); margin-top:auto;">🎧 ${s.sentences.length} ประโยคต่อเนื่อง · คำถาม ${s.questions.length} ข้อ</div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  body.querySelectorAll('[data-open-story]').forEach((card) => {
    card.addEventListener('click', () => {
      activeStoryId = card.dataset.openStory;
      storyAnswers = {};
      storySubmitted = false;
      isPlayingStory = false;
      speakingSentIdx = -1;
      storyHideMeaning = true;
      renderImmersionView(container, app);
      window.scrollTo(0, 0);
    });
  });
}

function renderStoryPlayer(container, app, story) {
  const done = getCompletedStories(app).includes(story.id);
  const correctCount = storySubmitted
    ? story.questions.filter((q, idx) => storyAnswers[idx] === q.answer).length
    : 0;

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
      <button class="btn btn-outline btn-sm" id="story-back">← รวมเรื่องสั้น</button>
      <div style="display:flex; gap:6px; align-items:center;">
        <span class="pill pill-indigo">${story.level}</span>
        ${done ? '<span class="pill pill-jade">✓ ผ่านแล้ว</span>' : ''}
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <h1 style="margin:0 0 4px; font-size:21px;">📖 ${story.title}</h1>
      <p style="margin:0 0 12px; font-size:14px; color:var(--ink-muted);">${story.subtitle}</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="story-play-all">
          ${isPlayingStory ? '⏹ หยุดเล่น' : '▶ ฟังทั้งเรื่องรวดเดียว'}
        </button>
        <button class="btn btn-outline btn-sm" id="story-toggle-meaning">
          ${storyHideMeaning ? '👁️ เปิดคำแปลไทย' : '🙈 ซ่อนคำแปลไทย'}
        </button>
        <button class="btn btn-outline btn-sm" id="story-toggle-pinyin">
          ${storyHidePinyin ? '👁️ เปิดพินอิน' : '🙈 ซ่อนพินอิน (ท้าทายตัวจีน)'}
        </button>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:22px;">
      ${story.sentences.map((sent, idx) => `
        <div class="dialogue-row ${speakingSentIdx === idx ? 'speaking-now' : ''}" data-sent-idx="${idx}" style="margin-bottom:0;">
          <span class="pill">${idx + 1}</span>
          <div style="flex:1;">
            <div class="hanzi-md" style="font-size:19.5px;">${sent.text}</div>
            ${!storyHidePinyin && app.state.settings.showPinyin ? `<div class="pinyin-line">${formatTonePinyinHTML(sent.reading, app.state.settings.toneColors)}</div>` : ''}
            ${!storyHideMeaning ? `<div class="meaning-line" style="color:var(--ink-muted); font-size:14px;">${sent.meaning}</div>` : ''}
          </div>
          <button class="speak-btn" data-speak-sent="${idx}">🔊 ฟัง</button>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <h2 style="margin:0 0 12px; font-size:17.5px;">📝 แบบทดสอบความเข้าใจท้ายเรื่อง (ผ่าน 2/3 ข้อ)</h2>
      ${story.questions.map((q, qIdx) => `
        <div style="margin-bottom:16px; padding-bottom:14px; border-bottom:1px dashed var(--border);">
          <div style="font-weight:700; margin-bottom:8px;">${qIdx + 1}. ${q.q}</div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${q.choices.map((ch, cIdx) => {
              const picked = storyAnswers[qIdx] === cIdx;
              let cls = picked ? 'btn btn-soft' : 'btn btn-outline';
              if (storySubmitted) {
                if (cIdx === q.answer) cls = 'btn btn-jade';
                else if (picked) cls = 'btn btn-primary';
              }
              return `<button class="${cls}" data-story-ans="${qIdx}:${cIdx}" ${storySubmitted ? 'disabled' : ''} style="justify-content:flex-start; white-space:normal; text-align:left;">${ch}</button>`;
            }).join('')}
          </div>
        </div>
      `).join('')}

      ${
        !storySubmitted
          ? `<button class="btn btn-primary" id="story-submit-btn" ${Object.keys(storyAnswers).length < story.questions.length ? 'disabled' : ''}>ตรวจคำตอบความเข้าใจ</button>`
          : `
        <div class="${correctCount >= 2 ? 'feedback-ok' : 'feedback-warn'}" style="margin-bottom:12px;">
          ${correctCount >= 2 ? `🎉 ยอดเยี่ยม! คุณเข้าใจเรื่องนี้ ${correctCount}/${story.questions.length} ข้อ — บันทึกผ่านเรียบร้อย!` : `ได้ ${correctCount}/${story.questions.length} ข้อ ลองเปิดคำแปลเทียบแล้วฟังใหม่อีกรอบนะครับ`}
        </div>
        <button class="btn btn-outline btn-sm" id="story-retry-quiz">ทำแบบทดสอบอีกครั้ง</button>
      `
      }
    </div>
  `;

  container.querySelector('#story-back').addEventListener('click', () => {
    speechEngine.cancelSequence();
    isPlayingStory = false;
    activeStoryId = null;
    renderImmersionView(container, app);
  });

  container.querySelector('#story-toggle-meaning').addEventListener('click', () => {
    storyHideMeaning = !storyHideMeaning;
    renderStoryPlayer(container, app, story);
  });
  container.querySelector('#story-toggle-pinyin').addEventListener('click', () => {
    storyHidePinyin = !storyHidePinyin;
    renderStoryPlayer(container, app, story);
  });

  container.querySelectorAll('[data-speak-sent]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(story.sentences[Number(btn.dataset.speakSent)].text));
  });

  container.querySelector('#story-play-all').addEventListener('click', () => {
    if (isPlayingStory) {
      speechEngine.cancelSequence();
      isPlayingStory = false;
      speakingSentIdx = -1;
      renderStoryPlayer(container, app, story);
      return;
    }
    isPlayingStory = true;
    speakingSentIdx = 0;
    renderStoryPlayer(container, app, story);
    speechEngine.speakSequence(
      story.sentences.map((s) => s.text),
      { rate: app.state.settings.speechRate, voiceURI: app.state.settings.voiceURI },
      (idx) => {
        speakingSentIdx = idx;
        container.querySelectorAll('[data-sent-idx]').forEach((el) => {
          el.classList.toggle('speaking-now', Number(el.dataset.sentIdx) === idx);
        });
      },
      () => {
        isPlayingStory = false;
        speakingSentIdx = -1;
        renderStoryPlayer(container, app, story);
      }
    );
  });

  container.querySelectorAll('[data-story-ans]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [qIdx, cIdx] = btn.dataset.storyAns.split(':').map(Number);
      storyAnswers[qIdx] = cIdx;
      renderStoryPlayer(container, app, story);
    });
  });

  container.querySelector('#story-submit-btn')?.addEventListener('click', () => {
    storySubmitted = true;
    const score = story.questions.filter((q, idx) => storyAnswers[idx] === q.answer).length;
    playFeedbackChime(score >= 2);
    if (score >= 2) {
      const doneList = getCompletedStories(app);
      if (!doneList.includes(story.id)) doneList.push(story.id);
      recordActivity(app.state, 'practice', 1, { countsForStreak: true });
      saveState(app.state);
    }
    renderStoryPlayer(container, app, story);
  });

  container.querySelector('#story-retry-quiz')?.addEventListener('click', () => {
    storyAnswers = {};
    storySubmitted = false;
    renderStoryPlayer(container, app, story);
  });
}

// ============================================================
// MODE 2: LIVE UNSCRIPTED ROLEPLAY SIMULATOR
// ============================================================
function renderRoleplayList(body, container, app, doneRps) {
  body.innerHTML = `
    <div class="card-soft" style="margin-bottom:14px; font-size:13.5px;">
      🎯 <strong>ฝึกคิดและพูดตอบโต้จริง (ไม่มีสคริปต์ให้ลอก!):</strong> คู่สนทนาคนจีนจะพูดถามทีละรอบ คุณเห็นแค่ "ภารกิจภาษาไทย" แล้วลอง <strong>พูดใส่ไมค์</strong> หรือ <strong>พิมพ์พินอิน/ตัวจีน</strong> ตอบกลับเอง ระบบจะตรวจคีย์เวิร์ดสำคัญและแสดงตัวอย่างคำตอบที่เป็นธรรมชาติให้เทียบครับ
    </div>
    <div class="grid-2">
      ${LIVE_ROLEPLAYS.map((rp) => {
        const done = doneRps.includes(rp.id);
        return `
          <div class="lesson-card ${done ? 'completed' : ''}" data-open-rp="${rp.id}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="pill pill-primary">${rp.level}</span>
              ${done ? '<span class="pill pill-jade">✓ โต้ตอบผ่านแล้ว</span>' : `<span class="pill">${rp.turns.length} รอบสนทนา</span>`}
            </div>
            <div style="font-size:17px; font-weight:700;">${rp.icon} ${rp.title}</div>
            <div style="font-size:13.5px; color:var(--ink-muted);">${rp.subtitle}</div>
            <div style="font-size:12px; color:var(--ink-muted); margin-top:auto;">คู่สนทนา: ${rp.partnerRole}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  body.querySelectorAll('[data-open-rp]').forEach((card) => {
    card.addEventListener('click', () => {
      activeRoleplayId = card.dataset.openRp;
      rpTurnIdx = 0;
      rpHistory = [];
      rpDraftInput = '';
      rpLastAudioUrl = null;
      renderImmersionView(container, app);
      window.scrollTo(0, 0);
      const rp = LIVE_ROLEPLAYS.find((r) => r.id === activeRoleplayId);
      if (rp) app.speak(rp.turns[0].partnerText);
    });
  });
}

function evaluateRoleplayResponse(inputText, keywords) {
  const raw = String(inputText || '').trim();
  if (!raw) return false;
  const norm = normalizePinyin(raw);
  return keywords.some((kw) => raw.includes(kw) || (norm && norm.includes(normalizePinyin(kw))));
}

function renderRoleplaySimulator(container, app, rp) {
  const isFinished = rpTurnIdx >= rp.turns.length;
  const currentTurn = !isFinished ? rp.turns[rpTurnIdx] : null;
  const currentEntry = rpHistory.find((h) => h.turnIdx === rpTurnIdx);
  const canASR = speechEngine.supportsRecognition();

  if (isFinished) {
    const doneList = getCompletedRoleplays(app);
    if (!doneList.includes(rp.id)) {
      doneList.push(rp.id);
      recordActivity(app.state, 'speaking', 2, { countsForStreak: true });
      saveState(app.state);
    }
    const matchedCount = rpHistory.filter((h) => h.matched).length;
    container.innerHTML = `
      <div class="celebration-card">
        <div style="font-size:48px;">${rp.icon}</div>
        <h1 style="margin:8px 0 4px; color:var(--jade); font-size:23px;">โต้ตอบครบทุกสถานการณ์แล้ว!</h1>
        <div style="font-size:15.5px; font-weight:600; margin-bottom:10px;">${rp.title}</div>
        <p style="color:var(--ink-muted); margin-bottom:18px;">คุณตอบตรงประเด็น ${matchedCount} / ${rp.turns.length} รอบ — ลองกดเล่นซ้ำโดยไม่ดูตัวอย่างเพื่อฝึกให้พูดคล่องขึ้นอีกนะครับ!</p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="rp-restart">↻ ฝึกสถานการณ์นี้อีกครั้ง</button>
          <button class="btn btn-outline" id="rp-back-list">← เลือกสถานการณ์อื่น</button>
        </div>
      </div>
    `;
    container.querySelector('#rp-restart').addEventListener('click', () => {
      rpTurnIdx = 0;
      rpHistory = [];
      rpDraftInput = '';
      renderImmersionView(container, app);
      app.speak(rp.turns[0].partnerText);
    });
    container.querySelector('#rp-back-list').addEventListener('click', () => {
      activeRoleplayId = null;
      renderImmersionView(container, app);
    });
    return;
  }

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
      <button class="btn btn-outline btn-sm" id="rp-exit">← รวมสถานการณ์</button>
      <span class="pill pill-primary">รอบที่ ${rpTurnIdx + 1} / ${rp.turns.length} · ${rp.title}</span>
    </div>

    <div class="dialogue-row speaker-a" style="margin-bottom:14px;">
      <span class="speaker-tag">${rp.partnerRole}</span>
      <div style="flex:1;">
        <div class="hanzi-md" style="font-size:20px;">${currentTurn.partnerText}</div>
        ${app.state.settings.showPinyin ? `<div class="pinyin-line">${formatTonePinyinHTML(currentTurn.partnerPinyin, app.state.settings.toneColors)}</div>` : ''}
        <div class="meaning-line" style="color:var(--ink-muted); font-size:14px;">${currentTurn.partnerMeaning}</div>
      </div>
      <button class="speak-btn" id="rp-replay-partner">🔊 ฟัง</button>
    </div>

    <div class="speaking-dock">
      <span class="pill pill-amber">🎯 ภารกิจของคุณ (คิดคำตอบเองโดยไม่มีสคริปต์!)</span>
      <div style="font-size:17px; font-weight:700; margin:8px 0 12px;">${currentTurn.mission}</div>

      <form id="rp-form" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <input
          type="text"
          id="rp-text-input"
          class="text-input"
          style="flex:1; min-width:200px;"
          placeholder="พิมพ์คำตอบเป็นพินอิน (เช่น woyao niuroumian) หรือตัวจีน..."
          value="${escapeHTML(rpDraftInput)}"
          autocomplete="off"
        />
        <button type="submit" class="btn btn-primary btn-sm">ส่งคำตอบ</button>
      </form>

      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${
          canASR
            ? `<button class="btn ${rpListening ? 'btn-primary pulse-recording' : 'btn-soft'} btn-sm" id="rp-mic-btn">
                ${rpListening ? '🎧 กำลังฟัง... พูดคำตอบจีนเลย!' : '🎤 พูดคำตอบใส่ไมค์ (zh-CN)'}
              </button>`
            : ''
        }
        <button class="btn ${rpRecording ? 'btn-primary pulse-recording' : 'btn-outline'} btn-sm" id="rp-rec-btn">
          ${rpRecording ? '⏹ หยุดอัดเสียง' : '🔴 อัดเสียงตอบเอง'}
        </button>
        <button class="btn btn-outline btn-sm" id="rp-peek-sample">💡 ดูตัวอย่างคำตอบ</button>
      </div>

      ${
        rpLastAudioUrl
          ? `<div class="speech-box" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <audio controls src="${rpLastAudioUrl}" style="height:34px; flex:1;"></audio>
              <button class="btn btn-jade btn-sm" id="rp-self-pass">✓ ฟังเสียงตัวเองแล้ว ไปรอบถัดไป →</button>
            </div>`
          : ''
      }

      ${
        currentEntry
          ? `
        <div class="${currentEntry.matched ? 'feedback-ok' : 'feedback-warn'}" style="margin-top:12px;">
          ${
            currentEntry.userText
              ? `คำตอบของคุณ: "<strong>${escapeHTML(currentEntry.userText)}</strong>" — ${
                  currentEntry.matched
                    ? '✓ สื่อสารได้ตรงประเด็นเยี่ยมมาก!'
                    : 'ลองเทียบกับตัวอย่างด้านล่างดูนะครับ (สื่อสารได้หลายแบบไม่จำเป็นต้องเหมือนเป๊ะ!)'
                }`
              : 'ตัวอย่างวิธีพูดที่เป็นธรรมชาติสำหรับสถานการณ์นี้:'
          }
        </div>
        <div style="margin-top:10px; display:flex; flex-direction:column; gap:8px;">
          ${currentTurn.samples.map((s) => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; background:#fff; border:1px solid var(--border); border-radius:10px;">
              <div>
                <div style="font-size:17px; font-weight:700;">${s.text}</div>
                <div style="font-size:13.5px;">${formatTonePinyinHTML(s.pinyin, app.state.settings.toneColors)}</div>
                <div style="font-size:13px; color:var(--ink-muted);">${s.meaning}</div>
              </div>
              <button class="speak-btn" data-rp-sample="${s.text}">🔊 ฟัง</button>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:14px; display:flex; justify-content:flex-end;">
          <button class="btn btn-jade" id="rp-next-turn">
            ${rpTurnIdx + 1 < rp.turns.length ? 'รอบสนทนาถัดไป →' : '🎉 สรุปผลสถานการณ์นี้'}
          </button>
        </div>
      `
          : ''
      }
    </div>
  `;

  container.querySelector('#rp-exit').addEventListener('click', () => {
    speechEngine.stopSpeaking();
    speechEngine.stopRecognition();
    activeRoleplayId = null;
    renderImmersionView(container, app);
  });

  container.querySelector('#rp-replay-partner').addEventListener('click', () => app.speak(currentTurn.partnerText));

  container.querySelectorAll('[data-rp-sample]').forEach((btn) => {
    btn.addEventListener('click', () => app.speak(btn.dataset.rpSample));
  });

  const submitAnswer = (answerText) => {
    const matched = evaluateRoleplayResponse(answerText, currentTurn.keywords);
    rpHistory = rpHistory.filter((h) => h.turnIdx !== rpTurnIdx);
    rpHistory.push({ turnIdx: rpTurnIdx, userText: answerText, matched, showSamples: true });
    playFeedbackChime(matched);
    recordActivity(app.state, 'speaking', 1, { countsForStreak: true });
    renderRoleplaySimulator(container, app, rp);
  };

  container.querySelector('#rp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#rp-text-input').value.trim();
    if (!val) return;
    rpDraftInput = val;
    submitAnswer(val);
  });

  container.querySelector('#rp-peek-sample').addEventListener('click', () => {
    rpHistory = rpHistory.filter((h) => h.turnIdx !== rpTurnIdx);
    rpHistory.push({ turnIdx: rpTurnIdx, userText: '', matched: false, showSamples: true });
    renderRoleplaySimulator(container, app, rp);
  });

  container.querySelector('#rp-mic-btn')?.addEventListener('click', () => {
    if (rpListening) {
      speechEngine.stopRecognition();
      rpListening = false;
      renderRoleplaySimulator(container, app, rp);
      return;
    }
    rpListening = true;
    renderRoleplaySimulator(container, app, rp);
    speechEngine.startRecognition({
      onResult: (spoken) => {
        rpListening = false;
        rpDraftInput = spoken;
        submitAnswer(spoken);
      },
      onError: (msg) => {
        rpListening = false;
        app.toast(msg);
        renderRoleplaySimulator(container, app, rp);
      },
      onEnd: () => {
        if (rpListening) {
          rpListening = false;
          renderRoleplaySimulator(container, app, rp);
        }
      },
    });
  });

  container.querySelector('#rp-rec-btn').addEventListener('click', async () => {
    if (rpRecording) {
      const { url, hasVoice } = await speechEngine.stopRecording();
      rpRecording = false;
      if (!hasVoice) {
        app.toast('ไม่ได้ยินเสียงพูดในคลิป ลองพูดให้ดังขึ้นใกล้ไมค์นะครับ');
      } else {
        rpLastAudioUrl = url;
      }
      renderRoleplaySimulator(container, app, rp);
    } else {
      try {
        await speechEngine.startRecording();
        rpRecording = true;
        renderRoleplaySimulator(container, app, rp);
      } catch (err) {
        app.toast(err.message || 'ไม่สามารถเปิดไมโครโฟนได้');
      }
    }
  });

  container.querySelector('#rp-self-pass')?.addEventListener('click', () => {
    rpHistory = rpHistory.filter((h) => h.turnIdx !== rpTurnIdx);
    rpHistory.push({ turnIdx: rpTurnIdx, userText: '(ตอบด้วยเสียงอัด)', matched: true, showSamples: true });
    rpLastAudioUrl = null;
    rpTurnIdx++;
    rpDraftInput = '';
    renderRoleplaySimulator(container, app, rp);
    if (rpTurnIdx < rp.turns.length) app.speak(rp.turns[rpTurnIdx].partnerText);
  });

  container.querySelector('#rp-next-turn')?.addEventListener('click', () => {
    rpTurnIdx++;
    rpDraftInput = '';
    rpLastAudioUrl = null;
    renderRoleplaySimulator(container, app, rp);
    if (rpTurnIdx < rp.turns.length) app.speak(rp.turns[rpTurnIdx].partnerText);
  });
}
