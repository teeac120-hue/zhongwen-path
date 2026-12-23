// Dashboard View: Daily 25-Minute Guided Study Plan + Readiness Progress
import { ALL_LESSONS, TRACKS, STUDY_ITEM_MAP } from '../data/curriculumIndex.js';
import { getDueCards } from '../engine/srs.js';
import { getTodayLog } from '../engine/storage.js';

export function renderDashboardView(container, app) {
  const { state } = app;
  const dueCards = getDueCards(state.srsCards);
  const totalSrs = Object.keys(state.srsCards).length;
  const masteredCount = Object.values(state.srsCards).filter((c) => c.interval >= 6).length;
  const completedLessons = state.progress.completedLessons || [];
  const today = getTodayLog(state);

  // Recommend next lesson
  const nextLesson = ALL_LESSONS.find((l) => !completedLessons.includes(l.id)) || ALL_LESSONS[0];
  const stage0Done = (state.progress.stage0Steps || []).length;
  const isAbsoluteStart = completedLessons.length === 0 && stage0Done < 5;

  // Communication readiness %
  const pinyinScore = Math.min(20, Math.max((state.progress.toneQuizBest || 0) * 0.2, stage0Done * 4));
  const lessonScore = (completedLessons.length / ALL_LESSONS.length) * 55;
  const srsScore = Math.min(25, (masteredCount / 80) * 25);
  const readinessPct = Math.min(100, Math.round(pinyinScore + lessonScore + srsScore));

  const step1Done = today.pinyin > 0 || stage0Done >= 5;
  const step2Done = totalSrs > 0 && dueCards.length === 0 && today.reviews > 0;
  const step3Done = today.lessons > 0;
  const step4Done = today.speaking > 0;

  container.innerHTML = `
    <div class="page-header">
      <h1>สวัสดีครับ! พร้อมฝึกภาษาจีนวันนี้หรือยัง? 👋</h1>
      <p>สูตรเรียนด้วยตัวเองวันละ 20–30 นาที แบบถูกหลัก: ปูเสียง → ทบทวน SRS → เรียนเป็นประโยค → พูดออกเสียงจริง</p>
    </div>

    <div class="hero-banner">
      <div>
        <span class="pill pill-amber" style="margin-bottom:8px;">
          ${isAbsoluteStart ? 'แนะนำสำหรับผู้เริ่มจากศูนย์' : `ก้าวต่อไปของคุณ · บทที่ ${nextLesson.order}/20`}
        </span>
        <h2>${isAbsoluteStart ? 'เริ่มต้นที่ ด่าน 0: พินอินและวรรณยุกต์ 4 เสียง' : nextLesson.title}</h2>
        <p>${
          isAbsoluteStart
            ? 'ใช้เวลาแค่ 10–15 นาทีเรียนรู้เสียงพินอินที่คนไทยมักออกผิด + ฝึกฟังวรรณยุกต์ 4 เสียงก่อนเข้าบทสนทนาแรกครับ'
            : nextLesson.subtitle
        }</p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="hero-cta">
          ${isAbsoluteStart ? '🎵 เริ่มด่าน 0 พินอินเลย' : '▶ เข้าเรียนบทนี้เลย'}
        </button>
        ${
          dueCards.length > 0
            ? `<button class="btn btn-outline" id="hero-srs-cta" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.28);">🧠 ทบทวน SRS (${dueCards.length} ใบ)</button>`
            : ''
        }
      </div>
    </div>

    <div class="grid-4" style="margin-bottom:22px;">
      <div class="stat-card">
        <div class="stat-label">เรียนต่อเนื่อง (Streak)</div>
        <div class="stat-value">🔥 ${state.progress.streakDays || 0} วัน</div>
        <div class="stat-sub">ความสม่ำเสมอคือหัวใจสำคัญ</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">บทเรียนที่จบแล้ว</div>
        <div class="stat-value">${completedLessons.length} / ${ALL_LESSONS.length}</div>
        <div class="stat-sub">ครบ 4 หมวดสื่อสารจริง</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">คลังคำ & ประโยค SRS</div>
        <div class="stat-value">${totalSrs}</div>
        <div class="stat-sub">จำแม่นแล้ว ${masteredCount} รายการ</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">ความพร้อมสื่อสาร</div>
        <div class="stat-value" style="color:var(--jade);">${readinessPct}%</div>
        <div class="progress-bar" style="margin-top:6px;">
          <div class="progress-fill" style="width:${readinessPct}%"></div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="section-title" style="margin-top:0;">📅 แผนเรียนวันนี้ (วันละ 25 นาที)</div>
        <div class="daily-step ${step1Done ? 'done' : ''}">
          <div class="step-check">${step1Done ? '✓' : '1'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">วอร์มเสียงพินอิน & คู่เสียงวรรณยุกต์ (5 นาที)</div>
            <div class="daily-step-desc">ฝึกหูแยกเสียง 1-2-3-4 ให้คม (คะแนนสูงสุด: ${state.progress.toneQuizBest || 0}%)</div>
          </div>
          <button class="btn btn-outline btn-sm" data-go="pinyin">ฝึกเลย</button>
        </div>

        <div class="daily-step ${step2Done ? 'done' : ''}">
          <div class="step-check">${step2Done ? '✓' : '2'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">ทบทวน SRS ที่ถึงกำหนด (5–10 นาที)</div>
            <div class="daily-step-desc">${
              totalSrs === 0
                ? 'เรียนบทแรกเพื่อปลดล็อกการ์ดทบทวนอัตโนมัติ'
                : dueCards.length > 0
                ? `มีการ์ดรอทบทวน ${dueCards.length} ใบวันนี้`
                : 'ทบทวนครบหมดแล้ววันนี้ เยี่ยมมาก!'
            }</div>
          </div>
          <button class="btn btn-outline btn-sm" data-go="srs">ทบทวน</button>
        </div>

        <div class="daily-step ${step3Done ? 'done' : ''}">
          <div class="step-check">${step3Done ? '✓' : '3'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">เรียนบทสนทนาใหม่ + ประกอบประโยค (10 นาที)</div>
            <div class="daily-step-desc">แนะนำ: ${nextLesson.title}</div>
          </div>
          <button class="btn btn-outline btn-sm" id="step-open-lesson">เปิดบทเรียน</button>
        </div>

        <div class="daily-step ${step4Done ? 'done' : ''}">
          <div class="step-check">${step4Done ? '✓' : '4'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">ฝึกพูด Shadowing / Roleplay โต้ตอบ (5 นาที)</div>
            <div class="daily-step-desc">ออกเสียงดังๆ อัดเสียงเทียบกับต้นฉบับ วันนี้ฝึกไปแล้ว ${today.speaking || 0} ครั้ง</div>
          </div>
          <button class="btn btn-outline btn-sm" id="step-open-speak">ฝึกพูด</button>
        </div>
      </div>

      <div>
        <div class="section-title" style="margin-top:0;">🧭 ความคืบหน้าทั้ง 4 หมวดหลักสูตร</div>
        <div class="card">
          ${TRACKS.map((track) => {
            const doneInTrack = track.lessons.filter((l) => completedLessons.includes(l.id)).length;
            const pct = Math.round((doneInTrack / track.lessons.length) * 100);
            return `
              <div style="margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong style="font-size:14.5px;">${track.name}</strong>
                  <span style="font-size:13px; color:var(--ink-muted);">${doneInTrack}/${track.lessons.length} บท</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%; background:${track.color};"></div>
                </div>
                <div style="font-size:12.5px; color:var(--ink-muted); margin-top:4px;">${track.description}</div>
              </div>
            `;
          }).join('')}
          <button class="btn btn-soft" style="width:100%; margin-top:6px;" data-go="curriculum">ดูบทเรียนทั้งหมด 20 บท →</button>
        </div>
      </div>
    </div>

    <div class="card-soft" style="margin-top:22px;">
      <strong>💡 เคล็ดลับเรียนเองให้สื่อสารได้จริง (ห้ามข้าม):</strong>
      <ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:var(--ink-muted);">
        <li><strong>สัปดาห์ที่ 1–2:</strong> เปิด "แสดงพินอิน" และ "คำอ่านเทียบไทย" ไว้ได้ แต่พยายามสังเกตพินอินเป็นหลัก</li>
        <li><strong>สัปดาห์ที่ 3 เป็นต้นไป:</strong> กดปิด "คำอ่านเทียบไทย" ทางซ้ายมือ แล้วฝึกอ่านจากพินอิน + ตัวจีน เพื่อไม่ให้สำเนียงเพี้ยนเป็นสำเนียงไทย</li>
        <li><strong>พูดออกเสียงเสมอ:</strong> การอ่านในใจช่วยให้จำ แต่การ <em>ออกเสียงดังๆ</em> เท่านั้นที่จะทำให้ปากพูดจีนได้จริงเวลาเจอคนจีน!</li>
      </ul>
    </div>
  `;

  container.querySelector('#hero-cta')?.addEventListener('click', () => {
    if (isAbsoluteStart) {
      app.navigate('pinyin');
    } else {
      app.openLesson(nextLesson.id);
    }
  });
  container.querySelector('#hero-srs-cta')?.addEventListener('click', () => app.navigate('srs'));
  container.querySelector('#step-open-lesson')?.addEventListener('click', () => app.openLesson(nextLesson.id));
  container.querySelector('#step-open-speak')?.addEventListener('click', () => app.openLesson(nextLesson.id, 'speak'));
  container.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => app.navigate(btn.dataset.go));
  });
}
