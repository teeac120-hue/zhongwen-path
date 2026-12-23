// Main Application Controller & Router
import { loadState, saveState } from './engine/storage.js';
import { getDueCards } from './engine/srs.js';
import { speechEngine } from './engine/speech.js';
import { renderDashboardView } from './views/dashboardView.js';
import { renderPinyinView } from './views/pinyinView.js';
import { renderCurriculumView, setActiveLesson } from './views/curriculumView.js';
import { renderSrsView } from './views/srsView.js';
import { renderHanziView } from './views/hanziView.js';
import { renderGuideView } from './views/guideView.js';

const ROUTE_TITLES = {
  dashboard: '中文之路 · หน้าหลัก',
  pinyin: 'ด่าน 0 · พินอิน & วรรณยุกต์',
  curriculum: 'บทเรียน 4 หมวด (20 บท)',
  srs: 'ทบทวนจำระยะยาว (SRS)',
  hanzi: 'ตัวอักษร & ฝึกพิมพ์แชท',
  guide: 'แผน 90 วัน & ตั้งค่า',
};

const app = {
  state: loadState(),
  route: 'dashboard',

  init() {
    this.bindNavigation();
    this.bindSettings();
    this.syncControls();
    this.updateSrsBadge();
    this.initVoiceStatus();
    this.render();
  },

  setMobileDrawer(open) {
    document.getElementById('sidebar')?.classList.toggle('open', open);
    document.getElementById('sidebar-backdrop')?.classList.toggle('open', open);
  },

  bindNavigation() {
    document.querySelectorAll('#main-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.route;
        if (target === 'curriculum') setActiveLesson(null);
        this.navigate(target);
        this.setMobileDrawer(false);
      });
    });

    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      const isOpen = document.getElementById('sidebar')?.classList.contains('open');
      this.setMobileDrawer(!isOpen);
    });
    document.getElementById('mobile-close-btn')?.addEventListener('click', () => this.setMobileDrawer(false));
    document.getElementById('sidebar-backdrop')?.addEventListener('click', () => this.setMobileDrawer(false));
    document.getElementById('mobile-srs-quick')?.addEventListener('click', () => {
      this.navigate('srs');
      this.setMobileDrawer(false);
    });
  },

  bindSettings() {
    document.getElementById('toggle-pinyin')?.addEventListener('change', (e) => {
      this.state.settings.showPinyin = e.target.checked;
      saveState(this.state);
      this.render();
    });
    document.getElementById('toggle-thai')?.addEventListener('change', (e) => {
      this.state.settings.showThaiPhonetic = e.target.checked;
      saveState(this.state);
      this.render();
    });
    document.getElementById('toggle-tone-colors')?.addEventListener('change', (e) => {
      this.state.settings.toneColors = e.target.checked;
      saveState(this.state);
      this.syncControls();
      this.render();
    });
    document.getElementById('select-speed')?.addEventListener('change', (e) => {
      this.state.settings.speechRate = Number(e.target.value);
      saveState(this.state);
    });
  },

  syncControls() {
    const s = this.state.settings;
    const pEl = document.getElementById('toggle-pinyin');
    const tEl = document.getElementById('toggle-thai');
    const cEl = document.getElementById('toggle-tone-colors');
    const spEl = document.getElementById('select-speed');
    const legendEl = document.getElementById('tone-legend');
    if (pEl) pEl.checked = s.showPinyin;
    if (tEl) tEl.checked = s.showThaiPhonetic;
    if (cEl) cEl.checked = s.toneColors;
    if (spEl) spEl.value = String(s.speechRate);
    if (legendEl) legendEl.style.display = s.toneColors ? 'flex' : 'none';
  },

  initVoiceStatus() {
    const updateBadge = (voices) => {
      const el = document.getElementById('voice-status');
      if (!el) return;
      if (voices.length > 0) {
        el.className = 'voice-status ok';
        el.textContent = `✓ พร้อมเสียงจีน: ${voices[0].name.slice(0, 26)}`;
      } else {
        el.className = 'voice-status warn';
        el.textContent = '⚠ ไม่พบเสียงจีน (ดูวิธีตั้งค่าในหน้าแผน 90 วัน)';
      }
    };
    speechEngine.onVoicesReady(updateBadge);
    setTimeout(() => updateBadge(speechEngine.chineseVoices), 800);
  },

  updateSrsBadge() {
    const due = getDueCards(this.state.srsCards).length;
    const badge = document.getElementById('nav-srs-badge');
    if (badge) {
      badge.textContent = String(due);
      badge.hidden = due === 0;
    }
    const mobileBtn = document.getElementById('mobile-srs-quick');
    const mobileCount = document.getElementById('mobile-srs-count');
    if (mobileBtn && mobileCount) {
      mobileCount.textContent = String(due);
      mobileBtn.hidden = due === 0;
    }
  },

  navigate(route) {
    speechEngine.cancelSequence();
    speechEngine.stopRecognition();
    this.route = route;
    document.querySelectorAll('#main-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });
    const mTitle = document.getElementById('mobile-page-title');
    if (mTitle) mTitle.textContent = ROUTE_TITLES[route] || '中文之路';
    this.render();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  },

  openLesson(lessonId, tab = 'vocab') {
    setActiveLesson(lessonId, tab);
    this.navigate('curriculum');
  },

  speak(text) {
    speechEngine.speak(text, {
      rate: this.state.settings.speechRate,
      voiceURI: this.state.settings.voiceURI,
    });
  },

  toast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  render() {
    const container = document.getElementById('app-content');
    if (!container) return;
    if (this.route === 'dashboard') renderDashboardView(container, this);
    else if (this.route === 'pinyin') renderPinyinView(container, this);
    else if (this.route === 'curriculum') renderCurriculumView(container, this);
    else if (this.route === 'srs') renderSrsView(container, this);
    else if (this.route === 'hanzi') renderHanziView(container, this);
    else if (this.route === 'guide') renderGuideView(container, this);
  },
};

document.addEventListener('DOMContentLoaded', () => app.init());
