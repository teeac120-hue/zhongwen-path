// Dashboard View: Clean Day-1 Onboarding + Goal Picker + Honest Course Progress + Backup Safety
import { ALL_LESSONS, getOrderedTracks } from '../data/curriculumIndex.js';
import { getDueCards } from '../engine/srs.js';
import { getTodayLog, needsBackupReminder, saveState } from '../engine/storage.js';

export function renderDashboardView(container, app) {
  const { state } = app;
  const dueCards = getDueCards(state.srsCards);
  const totalSrs = Object.keys(state.srsCards).length;
  const masteredCount = Object.values(state.srsCards).filter((c) => c.interval >= 6).length;
  const completedLessons = state.progress.completedLessons || [];
  const stage0Done = (state.progress.stage0Steps || []).length;
  const today = getTodayLog(state);
  const orderedTracks = getOrderedTracks(state.settings.learningGoal);

  // Recommend next lesson in user's preferred goal track first, then sequential
  const preferredLessons = orderedTracks.flatMap((t) => t.lessons);
  const nextLesson = preferredLessons.find((l) => !completedLessons.includes(l.id)) || ALL_LESSONS[0];
  const isDayOne = completedLessons.length === 0 && totalSrs === 0 && stage0Done === 0 && (state.progress.streakDays || 0) === 0;
  const shouldSuggestStage0 = completedLessons.length === 0 && stage0Done < 5;

  // Honest Course Progress % (clearly labeled as curriculum progress, NOT fluency guarantee)
  const stage0Score = (stage0Done / 5) * 20;
  const lessonScore = (completedLessons.length / ALL_LESSONS.length) * 60;
  const srsScore = Math.min(20, (masteredCount / 60) * 20);
  const coursePct = Math.min(100, Math.round(stage0Score + lessonScore + srsScore));

  // Today's 4-step checklist
  const step1Done = stage0Done >= 5 ? today.pinyin > 0 || today.speaking > 0 : stage0Done > 0 && today.pinyin > 0;
  const step2Done = totalSrs > 0 && dueCards.length === 0 && today.reviews > 0;
  const step3Done = today.lessons > 0 || today.practice > 0;
  const step4Done = today.speaking > 0;

  // Missed yesterday gentle welcome-back message
  const showBackupBanner = needsBackupReminder(state);

  if (isDayOne) {
    container.innerHTML = `
      <div class="page-header" style="margin-bottom:14px;">
        <h1>ยินดีต้อนรับสู่ 中文之路 👋</h1>
        <p>เรียนภาษาจีนด้วยตัวเองวันละ 20–30 นาที แบบถูกหลัก: ปูเสียง → พูดจริง → ทบทวน SRS</p>
      </div>

      <div class="hero-banner">
        <div>
          <span class="pill pill-amber" style="margin-bottom:8px;">เริ่มต้นจากศูนย์ · ใช้เวลาประมาณ 10 นาที</span>
          <h2>ก้าวแรก: ด่าน 0 พินอินและวรรณยุกต์ 4 เสียง</h2>
          <p>ฝึกฟังและลองออกเสียงใส่ไมค์ดูกราฟเสียงจริง เพื่อวางฐานเสียงให้คนจีนฟังออกตั้งแต่วันแรก</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="hero-cta">🎵 เริ่มด่าน 0 ตอนนี้เลย</button>
          <button class="btn btn-outline" id="hero-skip-l1" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.28);">หรือลองดูบทที่ 1 →</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <strong style="font-size:15.5px;">🎯 เป้าหมายหลักของคุณคืออะไร? (เลือกเพื่อจัดลำดับหมวดที่เหมาะกับคุณ)</strong>
        <div class="goal-grid">
          ${[
            { id: 'daily', icon: '🍜', label: 'ชีวิตประจำวัน' },
            { id: 'travel', icon: '✈️', label: 'ท่องเที่ยวในจีน' },
            { id: 'business', icon: '💼', label: 'ทำงาน / ค้าขาย' },
            { id: 'casual', icon: '💬', label: 'คุยเล่น / ซีรีส์' },
          ].map((g) => `
            <button class="goal-card ${state.settings.learningGoal === g.id ? 'selected' : ''}" data-pick-goal="${g.id}">
              <div style="font-size:22px; margin-bottom:4px;">${g.icon}</div>
              <div style="font-size:13.5px;">${g.label}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="card-soft">
        <strong style="font-size:14.5px;">เส้นทางการเรียนของคุณ (3 ขั้นง่ายๆ):</strong>
        <ol style="margin:8px 0 0; padding-left:20px; font-size:13.5px; color:var(--ink-muted);">
          <li style="margin-bottom:4px;"><strong>ด่าน 0 Bootcamp (5 ขั้น):</strong> ปูเสียงวรรณยุกต์ พยัญชนะ 23 ตัว สระ 22 กลุ่ม เครื่องผสมเสียง และวลียาว</li>
          <li style="margin-bottom:4px;"><strong>บทเรียน 40 บท (4 หมวด · 330+ ศัพท์):</strong> ตั้งแต่เอาตัวรอดจนถึงคุยคล่องระดับ HSK 2–3 พร้อมด่านทดสอบทุกบท</li>
          <li><strong>เรื่องสั้นฝึกฟัง 8 เรื่อง + โต้ตอบสด 6 สถานการณ์ + SRS:</strong> ฝึกฟังเรื่องยาวและคิดตอบนอกสคริปต์ทุกวัน</li>
        </ol>
      </div>
    `;

    container.querySelector('#hero-cta')?.addEventListener('click', () => app.navigate('pinyin'));
    container.querySelector('#hero-skip-l1')?.addEventListener('click', () => app.openLesson('daily-1', 'vocab'));
    container.querySelectorAll('[data-pick-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.learningGoal = btn.dataset.pickGoal;
        saveState(state);
        app.toast('จัดลำดับหมวดบทเรียนตามเป้าหมายของคุณแล้ว!');
        renderDashboardView(container, app);
      });
    });
    return;
  }

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:14px;">
      <h1>กลับมาลุยภาษาจีนกันต่อครับ! 👋</h1>
      <p>สูตรเรียนวันละ 20–30 นาที: ทบทวน SRS → เรียนบทต่อ → ฝึกพูดออกเสียงจริง</p>
    </div>

    ${
      showBackupBanner
        ? `
      <div class="feedback-warn" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <span>💾 อย่าลืมสำรองความคืบหน้าไว้เป็นไฟล์ JSON เพื่อกันเบราว์เซอร์ล้างข้อมูลนะครับ</span>
        <button class="btn btn-outline btn-sm" id="quick-go-backup">ไปสำรองข้อมูล</button>
      </div>
    `
        : ''
    }

    <div class="hero-banner">
      <div>
        <span class="pill pill-amber" style="margin-bottom:8px;">
          ${shouldSuggestStage0 ? `ด่าน 0 · ผ่านแล้ว ${stage0Done}/5 ขั้น` : `ก้าวต่อไป · บทที่ ${nextLesson.order}/${ALL_LESSONS.length}`}
        </span>
        <h2>${shouldSuggestStage0 ? 'ฝึกต่อที่ด่าน 0: พินอินและวรรณยุกต์' : `${nextLesson.order}. ${nextLesson.title}`}</h2>
        <p>${shouldSuggestStage0 ? 'ผ่านด่านฝึกพูดและทดสอบเสียงให้ครบ 5 ขั้น แล้วลุยบทสนทนาจริงได้คล่องขึ้นมาก' : nextLesson.subtitle}</p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="hero-cta">
          ${shouldSuggestStage0 ? '🎵 ฝึกด่าน 0 ต่อ' : '▶ เรียนบทนี้ต่อ'}
        </button>
        ${
          dueCards.length > 0
            ? `<button class="btn btn-outline" id="hero-srs-cta" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.28);">🧠 ทบทวน SRS (${dueCards.length} ใบ)</button>`
            : ''
        }
      </div>
    </div>

    <div class="grid-4" style="margin-bottom:18px;">
      <div class="stat-card">
        <div class="stat-label">เรียนต่อเนื่อง (Streak)</div>
        <div class="stat-value">🔥 ${state.progress.streakDays || 0} วัน</div>
        <div class="stat-sub">🛡️ มี Streak Freeze 1 วัน/สัปดาห์</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">บทเรียนที่ผ่านแล้ว</div>
        <div class="stat-value">${completedLessons.length} / ${ALL_LESSONS.length}</div>
        <div class="stat-sub">ด่าน 0 ผ่าน ${stage0Done}/5 ขั้น</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">คลังทบทวน SRS</div>
        <div class="stat-value">${totalSrs} ใบ</div>
        <div class="stat-sub">จำแม่นแล้ว ${masteredCount} · รอทวน ${dueCards.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">ความคืบหน้าหลักสูตร</div>
        <div class="stat-value" style="color:var(--jade);">${coursePct}%</div>
        <div class="progress-bar" style="margin-top:6px;">
          <div class="progress-fill" style="width:${coursePct}%"></div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="section-title" style="margin-top:0;">📅 แผนเรียนวันนี้ (วันละ 20–30 นาที)</div>

        <div class="daily-step ${step2Done ? 'done' : ''}">
          <div class="step-check">${step2Done ? '✓' : '1'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">ทบทวน SRS ที่ถึงกำหนด (5–10 นาที)</div>
            <div class="daily-step-desc">${
              totalSrs === 0
                ? 'ผ่านบทที่ 1 เพื่อเริ่มสะสมการ์ดทบทวนอัตโนมัติ'
                : dueCards.length > 0
                ? `มีการ์ดรอทบทวน ${dueCards.length} ใบวันนี้`
                : 'ทบทวนครบหมดแล้ววันนี้ เยี่ยมมาก!'
            }</div>
          </div>
          <button class="btn btn-outline btn-sm" data-go="srs">ทบทวน</button>
        </div>

        <div class="daily-step ${step1Done ? 'done' : ''}">
          <div class="step-check">${step1Done ? '✓' : '2'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">วอร์มเสียงพินอิน & วรรณยุกต์ (5 นาที)</div>
            <div class="daily-step-desc">ด่าน 0 ผ่าน ${stage0Done}/5 ขั้น · คะแนนคู่เสียงสูงสุด ${state.progress.toneQuizBest || 0}%</div>
          </div>
          <button class="btn btn-outline btn-sm" data-go="pinyin">ฝึกเสียง</button>
        </div>

        <div class="daily-step ${step3Done ? 'done' : ''}">
          <div class="step-check">${step3Done ? '✓' : '3'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">เรียนบทสนทนา + ประกอบประโยค (10 นาที)</div>
            <div class="daily-step-desc">บทต่อไป: ${nextLesson.order}. ${nextLesson.title}</div>
          </div>
          <button class="btn btn-outline btn-sm" id="step-open-lesson">เปิดบทเรียน</button>
        </div>

        <div class="daily-step ${step4Done ? 'done' : ''}">
          <div class="step-check">${step4Done ? '✓' : '4'}</div>
          <div class="daily-step-body">
            <div class="daily-step-title">ฝึกพูดออกเสียง Shadowing / Roleplay (5 นาที)</div>
            <div class="daily-step-desc">วันนี้ฝึกพูดไปแล้ว ${today.speaking || 0} ครั้ง</div>
          </div>
          <button class="btn btn-outline btn-sm" id="step-open-speak">ฝึกพูด</button>
        </div>
      </div>

      <div>
        <div class="section-title" style="margin-top:0;">🧭 ความคืบหน้าทั้ง 4 หมวด</div>
        <div class="card">
          ${orderedTracks.map((track) => {
            const doneInTrack = track.lessons.filter((l) => completedLessons.includes(l.id)).length;
            const pct = Math.round((doneInTrack / track.lessons.length) * 100);
            const isGoal = state.settings.learningGoal === track.id;
            return `
              <div style="margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
                  <strong style="font-size:14.5px;">${track.icon} ${track.name} ${isGoal ? '<span class="pill pill-primary" style="font-size:10.5px;">เป้าหมายหลัก</span>' : ''}</strong>
                  <span style="font-size:13px; color:var(--ink-muted);">${doneInTrack}/${track.lessons.length}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%; background:${track.color};"></div>
                </div>
              </div>
            `;
          }).join('')}
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
            <button class="btn btn-soft" style="flex:1;" data-go="curriculum">ดูครบ ${ALL_LESSONS.length} บท →</button>
            <button class="btn btn-outline" style="flex:1;" data-go="immersion">🎧 เรื่องสั้น & โต้ตอบสด</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#quick-go-backup')?.addEventListener('click', () => app.navigate('guide'));
  container.querySelector('#hero-cta')?.addEventListener('click', () => {
    if (shouldSuggestStage0) app.navigate('pinyin');
    else app.openLesson(nextLesson.id);
  });
  container.querySelector('#hero-srs-cta')?.addEventListener('click', () => app.navigate('srs'));
  container.querySelector('#step-open-lesson')?.addEventListener('click', () => app.openLesson(nextLesson.id));
  container.querySelector('#step-open-speak')?.addEventListener('click', () => app.openLesson(nextLesson.id, 'speak'));
  container.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => app.navigate(btn.dataset.go));
  });
}
