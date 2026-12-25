// Multi-Language Browser Speech Synthesis (TTS), Speech Recognition, and iOS-Safe MediaRecorder Shadowing
import { getLanguagePack } from '../lang/registry.js';

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function pickSupportedAudioMime() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/mp4',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // ignore
    }
  }
  return '';
}

class SpeechEngine {
  constructor() {
    this.langCode = 'zh';
    this.voices = [];
    this.langVoices = [];
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.lastRecordingUrl = null;
    this.lastRecordingHasVoice = false;
    this.recognition = null;
    this.onVoicesChangedCallbacks = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this._loadVoices();
        this.onVoicesChangedCallbacks.forEach((cb) => cb(this.langVoices));
      };
    }
  }

  get chineseVoices() {
    return this.langVoices;
  }

  setLanguage(langCode = 'zh') {
    this.langCode = langCode;
    this._loadVoices();
    this.onVoicesChangedCallbacks.forEach((cb) => cb(this.langVoices));
  }

  _getPack() {
    return getLanguagePack(this.langCode);
  }

  _loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pack = this._getPack();
    const regex = pack.voiceRegex || new RegExp(`^${pack.code}`, 'i');
    const pref = pack.preferredVoiceRegex || /natural|online|google/i;

    this.voices = window.speechSynthesis.getVoices() || [];
    this.langVoices = this.voices
      .filter((v) => regex.test(v.lang))
      .sort((a, b) => {
        const score = (v) => {
          let s = 0;
          if (v.lang.toLowerCase() === pack.speechLang.toLowerCase()) s += 10;
          if (pref.test(v.name)) s += 5;
          return s;
        };
        return score(b) - score(a);
      });
  }

  onVoicesReady(cb) {
    this.onVoicesChangedCallbacks.push(cb);
    if (this.langVoices.length > 0) cb(this.langVoices);
  }

  hasChineseVoice() {
    this._loadVoices();
    return this.langVoices.length > 0;
  }

  getBestVoice(preferredURI = '', alternateIndex = 0) {
    this._loadVoices();
    if (preferredURI && alternateIndex === 0) {
      const found = this.langVoices.find((v) => v.voiceURI === preferredURI);
      if (found) return found;
    }
    if (this.langVoices.length === 0) return null;
    return this.langVoices[alternateIndex % this.langVoices.length] || this.langVoices[0];
  }

  stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, { rate = 0.85, voiceURI = '', speakerIndex = 0, onEnd = null, onError = null } = {}) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onError) onError('เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน');
      return false;
    }
    this.stopSpeaking();

    const pack = this._getPack();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = pack.speechLang || 'zh-CN';
    utter.rate = Math.max(0.5, Math.min(1.5, rate));
    const voice = this.getBestVoice(voiceURI, speakerIndex);
    if (voice) utter.voice = voice;

    if (onEnd) utter.onend = onEnd;
    if (onError) utter.onerror = (e) => onError(e.error || 'ไม่สามารถเล่นเสียงได้');

    window.speechSynthesis.speak(utter);
    return true;
  }

  /**
   * Play a dialogue sequence. Supports alternating voices if items are { text, speakerIndex } or strings.
   */
  async speakSequence(lines, options = {}, onLineStart = null, onComplete = null) {
    this._seqCancelled = false;
    for (let i = 0; i < lines.length; i++) {
      if (this._seqCancelled) return;
      if (onLineStart) onLineStart(i);
      const entry = typeof lines[i] === 'string' ? { text: lines[i], speakerIndex: 0 } : lines[i];
      await new Promise((resolve) => {
        this.speak(entry.text, {
          ...options,
          speakerIndex: entry.speakerIndex || 0,
          onEnd: () => setTimeout(resolve, 420),
          onError: () => resolve(),
        });
      });
    }
    if (!this._seqCancelled && onComplete) onComplete();
  }

  cancelSequence() {
    this._seqCancelled = true;
    this.stopSpeaking();
  }

  // --- Speech Recognition (dynamic language) ---
  supportsRecognition() {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  startRecognition({ onResult, onError, onEnd }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      const tip = isIOSDevice()
        ? 'บน iPhone/iPad การตรวจจับเสียงผ่านเว็บยังไม่เสถียร แนะนำใช้ปุ่ม "🔴 อัดเสียงตัวเอง" ฟังเทียบต้นฉบับแทนครับ'
        : 'เบราว์เซอร์นี้ไม่รองรับการตรวจจับเสียงพูด แนะนำใช้โหมดอัดเสียง Shadowing หรือเปิดด้วย Chrome / Edge';
      if (onError) onError(tip);
      return false;
    }
    this.stopRecognition();

    const pack = this._getPack();
    const rec = new SR();
    rec.lang = pack.speechLang || 'zh-CN';
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    rec.onresult = (event) => {
      const results = [];
      for (let i = 0; i < event.results[0].length; i++) {
        results.push(event.results[0][i].transcript);
      }
      if (onResult) onResult(results[0] || '', results);
    };
    rec.onerror = (e) => {
      const iosNote = isIOSDevice()
        ? ' (บน iPhone แนะนำใช้โหมด 🔴 อัดเสียงตัวเองฟังเทียบ จะเสถียรที่สุดครับ)'
        : '';
      const msgMap = {
        'not-allowed': 'กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์',
        'no-speech': 'ไม่ได้ยินเสียงพูด กรุณาลองพูดใกล้ไมค์อีกครั้ง',
        'network': `การตรวจเสียงอัตโนมัติต้องต่ออินเทอร์เน็ต — หากออฟไลน์ให้ใช้โหมด 🔴 อัดเสียงตัวเองแทนครับ${iosNote}`,
        'service-not-allowed': `อุปกรณ์นี้ปิดบริการรู้จำเสียงผ่านเว็บ แนะนำใช้โหมด 🔴 อัดเสียงตัวเองฟังเทียบแทนครับ`,
      };
      if (onError) onError(msgMap[e.error] || `ไม่สามารถตรวจเสียงได้ (${e.error})${iosNote}`);
    };
    rec.onend = () => {
      if (onEnd) onEnd();
    };

    this.recognition = rec;
    try {
      rec.start();
      return true;
    } catch {
      if (onError) onError('ไม่สามารถเริ่มจับเสียงได้ กรุณาลองใหม่ หรือใช้โหมดอัดเสียงแทน');
      return false;
    }
  }

  stopRecognition() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
  }

  // --- iOS-Safe Microphone Recording + Voice Activity Detection ---
  async startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('เบราว์เซอร์นี้ไม่รองรับการอัดเสียงผ่านไมโครโฟน');
    }
    // Create/resume AudioContext synchronously on user tap for iOS Safari compatibility
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    if (AudioContext) {
      ctx = new AudioContext();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.audioChunks = [];
    this.lastRecordingHasVoice = false;

    // Monitor voice activity (RMS) so silent clicks don't pass as speaking
    this._vadCtx = ctx;
    this._vadTimer = null;
    if (ctx) {
      try {
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        src.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);
        let voicedFrames = 0;
        this._vadTimer = setInterval(() => {
          analyser.getFloatTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          if (Math.sqrt(sum / buf.length) > 0.015) voicedFrames++;
          if (voicedFrames >= 3) this.lastRecordingHasVoice = true;
        }, 60);
      } catch {
        this.lastRecordingHasVoice = true;
      }
    } else {
      this.lastRecordingHasVoice = true;
    }

    const mimeType = pickSupportedAudioMime();
    this.mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    this._activeStream = stream;

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.audioChunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  stopRecording() {
    return new Promise((resolve) => {
      if (this._vadTimer) {
        clearInterval(this._vadTimer);
        this._vadTimer = null;
      }
      if (this._vadCtx) {
        this._vadCtx.close().catch(() => {});
        this._vadCtx = null;
      }
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve({ url: this.lastRecordingUrl, hasVoice: this.lastRecordingHasVoice });
        return;
      }
      const actualMime = this.mediaRecorder.mimeType || pickSupportedAudioMime() || 'audio/mp4';
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.audioChunks, { type: actualMime });
        if (this.lastRecordingUrl) URL.revokeObjectURL(this.lastRecordingUrl);
        this.lastRecordingUrl = URL.createObjectURL(blob);
        if (this._activeStream) {
          this._activeStream.getTracks().forEach((t) => t.stop());
          this._activeStream = null;
        }
        resolve({ url: this.lastRecordingUrl, hasVoice: this.lastRecordingHasVoice });
      };
      this.mediaRecorder.stop();
    });
  }
}

export const speechEngine = new SpeechEngine();
