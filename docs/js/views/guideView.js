// 90-Day Roadmap, Windows Voice Setup Guide, Free Resources, and JSON Backup/Restore
import { STUDY_ROADMAP, FREE_RESOURCES } from '../data/hanziRadicals.js';
import { speechEngine } from '../engine/speech.js';
import { defaultState, exportStateJSON, importStateJSON, saveState } from '../engine/storage.js';

export function renderGuideView(container, app) {
  const voices = speechEngine.chineseVoices;

  container.innerHTML = `
    <div class="page-header">
      <h1>🗺️ แผนเรียน 90 วัน & ตั้งค่าเสียงภาษาจีน (ฟรี 100%)</h1>
      <p>เส้นทางเรียนด้วยตัวเองอย่างเป็นระบบจากศูนย์จนสื่อสารได้จริง พร้อมคู่มือตั้งค่าเสียงพูดธรรมชาติและสำรองข้อมูลการเรียน</p>
    </div>

    <div class="section-title" style="margin-top:0;">📅 แผนปฏิบัติการ 90 วัน (0 → สื่อสารชีวิตประจำวัน ท่องเที่ยว งาน และแชทได้)</div>
    <div class="grid-2" style="margin-bottom:24px;">
      ${STUDY_ROADMAP.map((step, i) => `
        <div class="card">
          <span class="pill pill-primary">${step.phase}</span>
          <h3 style="margin:8px 0 4px; font-size:17px;">เฟส ${i + 1}: ${step.title}</h3>
          <div style="font-size:13.5px; color:var(--jade); font-weight:600; margin-bottom:10px;">🎯 เป้าหมาย: ${step.goal}</div>
          <ul style="margin:0; padding-left:18px; font-size:13.5px; color:var(--ink-muted);">
            ${step.daily.map((d) => `<li style="margin-bottom:4px;">${d}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    </div>

    <div class="section-title">🔊 ตั้งค่าเสียงอ่านภาษาจีน (TTS Voice)</div>
    <div class="card" style="margin-bottom:24px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
        <div>
          <strong>เลือกเสียงภาษาจีนที่มีในเบราว์เซอร์ของคุณ:</strong>
          <div style="font-size:13px; color:var(--ink-muted);">แนะนำเปิดโปรแกรมด้วย <strong>Microsoft Edge</strong> เพราะมีเสียง AI ภาษาจีน (Microsoft Xiaoxiao / Yunxi Natural) ฟรีและเหมือนคนจีนพูดจริงมาก!</div>
        </div>
        <button class="btn btn-soft btn-sm" id="test-voice-btn">🔊 ทดสอบฟังเสียงตอนนี้</button>
      </div>

      ${
        voices.length > 0
          ? `
        <select id="voice-selector" class="text-input" style="max-width:460px;">
          <option value="">เลือกเสียงที่ดีที่สุดอัตโนมัติ (${voices[0].name})</option>
          ${voices.map((v) => `<option value="${v.voiceURI}" ${app.state.settings.voiceURI === v.voiceURI ? 'selected' : ''}>${v.name} (${v.lang})</option>`).join('')}
        </select>
      `
          : `
        <div class="feedback-warn">
          ยังไม่พบเสียงภาษาจีนในเบราว์เซอร์นี้ครับ! วิธีเพิ่มเสียงจีนฟรีใน Windows (ใช้เวลา 1 นาที):
          <ol style="margin:6px 0 0; padding-left:20px; font-weight:500;">
            <li>เปิด <strong>Windows Settings</strong> → <strong>Time & language</strong> → <strong>Language & region</strong></li>
            <li>กด <strong>Add a language</strong> → ค้นหา <strong>Chinese (Simplified, China)</strong> → ติ๊ก <strong>Text-to-speech</strong> แล้วกด Install</li>
            <li>หรือเปิดเว็บนี้ใน <strong>Microsoft Edge</strong> เพื่อใช้เสียง Microsoft Xiaoxiao Online ได้ทันทีฟรี!</li>
          </ol>
        </div>
      `
      }
    </div>

    <div class="section-title">🚀 แหล่งฝึกภาษาจีนฟรีต่อยอดสู่ระดับเจ้าของภาษา</div>
    <div class="grid-2" style="margin-bottom:24px;">
      ${FREE_RESOURCES.map((res) => `
        <div class="card">
          <span class="pill pill-indigo pill-wrap">${res.category}</span>
          <div style="font-size:16px; font-weight:700; margin:8px 0 4px;">${res.name}</div>
          <div style="font-size:13.5px; color:var(--ink-muted);">${res.desc}</div>
        </div>
      `).join('')}
    </div>

    <div class="section-title">💾 สำรอง / กู้คืนข้อมูลการเรียนของคุณ</div>
    <div class="card">
      <p style="margin:0 0 12px; font-size:14px; color:var(--ink-muted);">
        ความคืบหน้าและคิวทบทวน SRS ทั้งหมดถูกเก็บไว้ในเครื่องของคุณอย่างปลอดภัย คุณสามารถส่งออกเป็นไฟล์ JSON เพื่อสำรองหรือย้ายไปเปิดเครื่องอื่นได้ตลอดเวลา
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-outline" id="export-btn">⬇️ ดาวน์โหลดไฟล์สำรอง (.json)</button>
        <label class="btn btn-outline" style="cursor:pointer;">
          ⬆️ นำเข้าไฟล์สำรอง (.json)
          <input type="file" id="import-file" accept=".json" hidden />
        </label>
        <button class="btn btn-outline" id="reset-progress-btn" style="color:var(--danger); border-color:#FCA5A5;">🗑️ รีเซ็ตข้อมูลทั้งหมด</button>
      </div>
    </div>
  `;

  container.querySelector('#test-voice-btn')?.addEventListener('click', () => {
    app.speak('你好！欢迎来到中文之路，每天坚持练习，你一定可以流利地说中文！');
  });

  container.querySelector('#voice-selector')?.addEventListener('change', (e) => {
    app.state.settings.voiceURI = e.target.value;
    saveState(app.state);
    app.speak('你好，我是你的中文老师。');
    app.toast('เปลี่ยนเสียงภาษาจีนเรียบร้อยแล้ว');
  });

  container.querySelector('#export-btn').addEventListener('click', () => {
    const dataStr = exportStateJSON(app.state);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zhongwen-path-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    app.toast('ดาวน์โหลดไฟล์สำรองข้อมูลเรียบร้อยแล้ว');
  });

  container.querySelector('#import-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      app.state = importStateJSON(text);
      app.syncControls();
      app.updateSrsBadge();
      app.toast('นำเข้าข้อมูลการเรียนสำเร็จ!');
      renderGuideView(container, app);
    } catch (err) {
      app.toast(`ไม่สามารถนำเข้าได้: ${err.message}`);
    }
  });

  container.querySelector('#reset-progress-btn').addEventListener('click', () => {
    if (!window.confirm('ต้องการล้างสถิติและข้อมูล SRS ทั้งหมดเริ่มใหม่ตั้งแต่ต้นใช่ไหมครับ?')) return;
    app.state = defaultState();
    saveState(app.state);
    app.syncControls();
    app.updateSrsBadge();
    app.toast('รีเซ็ตข้อมูลการเรียนเรียบร้อยแล้ว');
    app.navigate('dashboard');
  });
}
