// 90-Day Roadmap, Voice Setup, Free Resources, Storage Protection & JSON Backup/Restore
import { STUDY_ROADMAP, FREE_RESOURCES } from '../data/hanziRadicals.js';
import { speechEngine } from '../engine/speech.js';
import { defaultState, exportStateJSON, importStateJSON, saveState } from '../engine/storage.js';
import { listLanguagePacks } from '../lang/registry.js';

export function renderGuideView(container, app) {
  const voices = speechEngine.langVoices;
  const lastBackup = app.state.progress.lastBackupAt
    ? new Date(app.state.progress.lastBackupAt).toLocaleString('th-TH')
    : 'ยังไม่เคยสำรอง';
  const packs = listLanguagePacks();

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:16px;">
      <h1>🗺️ แผน 90 วัน & ตั้งค่าระบบ</h1>
      <p>เส้นทางเรียนจากศูนย์จนสื่อสารได้จริง พร้อมตั้งค่าเสียงพูด สำรองข้อมูล และข้อมูลแพลตฟอร์ม</p>
    </div>

    <div class="section-title" style="margin-top:0;">💾 สำรอง / กู้คืนข้อมูลการเรียน (แนะนำทำทุกสัปดาห์)</div>
    <div class="card" style="margin-bottom:22px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <span class="pill ${app.storagePersisted ? 'pill-jade' : 'pill-amber'}">
          ${app.storagePersisted ? '✓ พื้นที่เก็บข้อมูลถาวร (Persistent)' : '⚠ เก็บในเบราว์เซอร์ (แนะนำเพิ่มลงหน้าจอโฮม + สำรอง JSON)'}
        </span>
        <span class="pill">สำรองล่าสุด: ${lastBackup}</span>
      </div>
      <p style="margin:0 0 12px; font-size:13.5px; color:var(--ink-muted);">
        รองรับทั้งการสำรองเก็บไว้กันเบราว์เซอร์ล้างข้อมูล และการย้ายความคืบหน้าระหว่างมือถือกับคอมพิวเตอร์ (รองรับไฟล์สำรอง v1 และ v2)
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="export-btn">⬇️ ดาวน์โหลดไฟล์สำรอง (.json)</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          ⬆️ นำเข้าไฟล์สำรอง (.json)
          <input type="file" id="import-file" accept=".json" hidden />
        </label>
        <button class="btn btn-outline btn-sm" id="reset-progress-btn" style="color:var(--danger); border-color:#FCA5A5;">🗑️ รีเซ็ตข้อมูลทั้งหมด</button>
      </div>
    </div>

    <div class="section-title">🔊 ตั้งค่าเสียงอ่าน (${app.pack.name.th} · ${app.pack.speechLang})</div>
    <div class="card" style="margin-bottom:22px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
        <div style="flex:1; min-width:220px;">
          <strong>เลือกเสียงพูดที่มีในอุปกรณ์ของคุณ:</strong>
          <div style="font-size:13px; color:var(--ink-muted);">หากมีหลายเสียง ระบบจะสลับเสียงผู้พูด A/B ให้อัตโนมัติในบทสนทนาครับ (บน Windows แนะนำ Edge สำหรับเสียง Microsoft Xiaoxiao Natural ฟรี)</div>
        </div>
        <button class="btn btn-soft btn-sm" id="test-voice-btn">🔊 ทดสอบฟังเสียง</button>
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
        <div class="feedback-warn" style="font-size:13.5px;">
          ยังไม่พบเสียงภาษาจีนในเบราว์เซอร์นี้ครับ! วิธีเพิ่มเสียงจีนฟรีใน Windows:
          <ol style="margin:6px 0 0; padding-left:20px; font-weight:500;">
            <li>เปิด <strong>Windows Settings</strong> → <strong>Time & language</strong> → <strong>Language & region</strong></li>
            <li>กด <strong>Add a language</strong> → <strong>Chinese (Simplified, China)</strong> → ติ๊ก <strong>Text-to-speech</strong></li>
            <li>หรือเปิดลิงก์นี้บนมือถือ / <strong>Microsoft Edge</strong> เพื่อใช้เสียงธรรมชาติได้ทันทีฟรี</li>
          </ol>
        </div>
      `
      }
    </div>

    <div class="section-title">🌍 ภาษาที่รองรับ (Multi-Language Ready Architecture)</div>
    <div class="card-soft" style="margin-bottom:22px; font-size:13.5px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
        ${packs.map((p) => `<span class="pill pill-jade">✓ ${p.name.th} (${p.name.native})</span>`).join('')}
        <span class="pill">⏳ ภาษาอังกฤษ (เร็วๆ นี้)</span>
        <span class="pill">⏳ ภาษาญี่ปุ่น (เร็วๆ นี้)</span>
        <span class="pill">⏳ ภาษาเกาหลี (เร็วๆ นี้)</span>
      </div>
      <div style="color:var(--ink-muted);">ข้อมูลความคืบหน้าของคุณถูกแยกเก็บเป็นสัดส่วนตามภาษา (Schema v2) พร้อมรองรับการเพิ่มภาษาใหม่โดยข้อมูลไม่ปนกันครับ</div>
    </div>

    <div class="section-title">📅 แผนปฏิบัติการ 90 วัน</div>
    <div class="grid-2" style="margin-bottom:22px;">
      ${STUDY_ROADMAP.map((step, i) => `
        <div class="card">
          <span class="pill pill-primary">${step.phase}</span>
          <h3 style="margin:8px 0 4px; font-size:16.5px;">เฟส ${i + 1}: ${step.title}</h3>
          <div style="font-size:13px; color:var(--jade); font-weight:600; margin-bottom:8px;">🎯 ${step.goal}</div>
          <ul style="margin:0; padding-left:18px; font-size:13.5px; color:var(--ink-muted);">
            ${step.daily.map((d) => `<li style="margin-bottom:4px;">${d}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    </div>

    <div class="section-title">🚀 แหล่งฝึกภาษาจีนฟรีต่อยอดสู่ระดับเจ้าของภาษา</div>
    <div class="grid-2">
      ${FREE_RESOURCES.map((res) => `
        <div class="card">
          <span class="pill pill-indigo pill-wrap">${res.category}</span>
          <div style="font-size:16px; font-weight:700; margin:8px 0 4px;">${res.name}</div>
          <div style="font-size:13.5px; color:var(--ink-muted);">${res.desc}</div>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelector('#test-voice-btn')?.addEventListener('click', () => {
    app.speak(app.pack.sampleTestSentence);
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
    renderGuideView(container, app);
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
