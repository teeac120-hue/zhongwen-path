// Main Application Controller with URL Hash Routing, Multi-Language Pack hook, and Storage Persistence
import {
  loadState,
  saveState,
  getRootState,
  requestPersistentStorage,
  setSaveErrorHandler,
} from './engine/storage.js';
import { getDueCards } from './engine/srs.js';
import { speechEngine } from './engine/speech.js';
import { getLanguagePack } from './lang/registry.js';
import { renderDashboardView } from './views/dashboardView.js';
import { renderPinyinView, setPinyinTab } from './views/pinyinView.js';
import { renderCurriculumView, setActiveLesson } from './views/curriculumView.js';
import { renderImmersionView, setImmersionTab } from './views/immersionView.js';
import { renderSrsView } from './views/srsView.js';
import { renderHanziView, setHanziTab } from './views/hanziView.js';
import { renderGuideView } from './views/guideView.js';

const ROUTE_TITLES = {
  dashboard: '中文之路 · หน้าหลัก',
  pinyin: 'ด่าน 0 · พินอิน & วรรณยุกต์',
  curriculum: 'บทเรียน 4 หมวด (40 บท)',
  immersion: 'เรื่องสั้น & โต้ตอบสด',
  srs: 'ทบทวนจำระยะยาว (SRS)',
  hanzi: 'ตัวอักษร & ฝึกพิมพ์แชท',
  guide: 'แผน 90 วัน & ตั้งค่า',
};

const app = {
  state: loadState(),
  langCode: getRootState().activeLang || 'zh',
  pack: getLanguagePack(getRootState().activeLang || 'zh'),
  route: 'dashboard',
  storagePersisted: false,

  init() {
    setSaveErrorHandler((msg) => this.toast(msg));
    speechEngine.setLanguage(this.langCode);
    requestPersistentStorage().then((ok) => {
      this.storagePersisted = Boolean(ok);
    });

    this.bindNavigation();
    this.bindSettings();
    this.syncControls();
    this.updateSrsBadge();
    this.initVoiceStatus();

    // Parse initial URL hash & listen for back/forward navigation
    window.addEventListener('hashchange', () => this.applyHashRoute(false));
    this.applyHashRoute(true);
  },

  applyHashRoute(isInitial = false) {
    const raw = (location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) {
      this.route = 'dashboard';
      setActiveLesson(null);
      if (isInitial) this.renderCurrent(false);
      else this.renderCurrent(true);
      return;
    }

    const parts = raw.split('/').filter(Boolean);
    const head = parts[0];

    if (head === 'lesson' && parts[1]) {
      this.route = 'curriculum';
      setActiveLesson(parts[1], parts[2] || 'vocab');
    } else if (head === 'pinyin') {
      this.route = 'pinyin';
      if (parts[1]) setPinyinTab(parts[1]);
    } else if (head === 'hanzi') {
      this.route = 'hanzi';
      if (parts[1]) setHanziTab(parts[1]);
    } else if (head === 'immersion') {
      this.route = 'immersion';
      if (parts[1]) setImmersionTab(parts[1]);
    } else if (ROUTE_TITLES[head]) {
      this.route = head;
      if (head === 'curriculum') setActiveLesson(null);
    } else {
      this.route = 'dashboard';
      setActiveLesson(null);
    }

    this.renderCurrent(true);
  },

  setHashSilently(hashPath) {
    const desired = `#/${hashPath.replace(/^\/+/, '')}`;
    if (location.hash !== desired) {
      location.hash = desired;
    }
  },

  setMobileDrawer(open) {
    document.getElementById('sidebar')?.classList.toggle('open', open);
    document.getElementById('sidebar-backdrop')?.classList.toggle('open', open);
  },

  bindNavigation() {
    const handleRouteClick = (target) => {
      if (target === 'curriculum') setActiveLesson(null);
      this.navigate(target);
      this.setMobileDrawer(false);
    };

    document.querySelectorAll('#main-nav .nav-item, #bottom-nav .bnav-item').forEach((btn) => {
      btn.addEventListener('click', () => handleRouteClick(btn.dataset.route));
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
        el.textContent = `✓ พร้อมเสียง (${voices.length}): ${voices[0].name.slice(0, 22)}`;
      } else {
        el.className = 'voice-status warn';
        el.textContent = '⚠ ไม่พบเสียงจีน (ดูวิธีตั้งค่าในหน้าแผน 90 วัน)';
      }
    };
    speechEngine.onVoicesReady(updateBadge);
    setTimeout(() => updateBadge(speechEngine.langVoices), 800);
  },

  updateSrsBadge() {
    const due = getDueCards(this.state.srsCards).length;
    const badge = document.getElementById('nav-srs-badge');
    if (badge) {
      badge.textContent = String(due);
      badge.hidden = due === 0;
    }
    const bBadge = document.getElementById('bnav-srs-badge');
    if (bBadge) {
      bBadge.textContent = String(due);
      bBadge.hidden = due === 0;
    }
    const mobileBtn = document.getElementById('mobile-srs-quick');
    const mobileCount = document.getElementById('mobile-srs-count');
    if (mobileBtn && mobileCount) {
      mobileCount.textContent = String(due);
      mobileBtn.hidden = due === 0;
    }
    document.title = due > 0
      ? `(${due}) 中文之路 · เรียนภาษาจีนด้วยตัวเอง`
      : '中文之路 · ZhongWen Path — เรียนภาษาจีนด้วยตัวเองอย่างถูกหลัก';
  },

  navigate(route, subPath = '') {
    speechEngine.cancelSequence();
    speechEngine.stopRecognition();
    this.route = route;
    const hashTarget = subPath ? `${route}/${subPath}` : route;
    this.setHashSilently(hashTarget);
    this.renderCurrent(true);
  },

  openLesson(lessonId, tab = 'vocab') {
    speechEngine.cancelSequence();
    speechEngine.stopRecognition();
    this.route = 'curriculum';
    setActiveLesson(lessonId, tab);
    this.setHashSilently(`lesson/${lessonId}/${tab}`);
    this.renderCurrent(true);
  },

  renderCurrent(scrollToTop = true) {
    document.querySelectorAll('#main-nav .nav-item, #bottom-nav .bnav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === this.route);
    });
    const mTitle = document.getElementById('mobile-page-title');
    if (mTitle) mTitle.textContent = ROUTE_TITLES[this.route] || '中文之路';
    this.render();
    if (scrollToTop) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  },

  speak(text, speakerIndex = 0) {
    speechEngine.speak(text, {
      rate: this.state.settings.speechRate,
      voiceURI: this.state.settings.voiceURI,
      speakerIndex,
    });
  },

  toast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  },

  render() {
    const container = document.getElementById('app-content');
    if (!container) return;
    if (this.route === 'dashboard') renderDashboardView(container, this);
    else if (this.route === 'pinyin') renderPinyinView(container, this);
    else if (this.route === 'curriculum') renderCurriculumView(container, this);
    else if (this.route === 'immersion') renderImmersionView(container, this);
    else if (this.route === 'srs') renderSrsView(container, this);
    else if (this.route === 'hanzi') renderHanziView(container, this);
    else if (this.route === 'guide') renderGuideView(container, this);
  },
};

document.addEventListener('DOMContentLoaded', () => app.init());
