// Free browser Speech Synthesis (Mandarin TTS), Speech Recognition (zh-CN), and MediaRecorder Shadowing

class SpeechEngine {
  constructor() {
    this.voices = [];
    this.chineseVoices = [];
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.lastRecordingUrl = null;
    this.recognition = null;
    this.onVoicesChangedCallbacks = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this._loadVoices();
        this.onVoicesChangedCallbacks.forEach((cb) => cb(this.chineseVoices));
      };
    }
  }

  _loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voices = window.speechSynthesis.getVoices() || [];
    this.chineseVoices = this.voices
      .filter((v) => /^zh(-|_)?(CN|Hans|SG|TW|HK)?/i.test(v.lang))
      .sort((a, b) => {
        // Prefer zh-CN / Mainland Mandarin and Natural/Online Microsoft/Google voices
        const score = (v) => {
          let s = 0;
          if (/zh[-_]CN/i.test(v.lang)) s += 10;
          if (/xiaoxiao|yunxi|yunjian|google|natural|online/i.test(v.name)) s += 5;
          return s;
        };
        return score(b) - score(a);
      });
  }

  onVoicesReady(cb) {
    this.onVoicesChangedCallbacks.push(cb);
    if (this.chineseVoices.length > 0) cb(this.chineseVoices);
  }

  hasChineseVoice() {
    this._loadVoices();
    return this.chineseVoices.length > 0;
  }

  getBestVoice(preferredURI = '') {
    this._loadVoices();
    if (preferredURI) {
      const found = this.chineseVoices.find((v) => v.voiceURI === preferredURI);
      if (found) return found;
    }
    return this.chineseVoices[0] || null;
  }

  stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, { rate = 0.85, voiceURI = '', onEnd = null, onError = null } = {}) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onError) onError('เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน');
      return false;
    }
    this.stopSpeaking();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = Math.max(0.5, Math.min(1.4, rate));
    const voice = this.getBestVoice(voiceURI);
    if (voice) utter.voice = voice;

    if (onEnd) utter.onend = onEnd;
    if (onError) utter.onerror = (e) => onError(e.error || 'ไม่สามารถเล่นเสียงได้');

    window.speechSynthesis.speak(utter);
    return true;
  }

  async speakSequence(lines, options = {}, onLineStart = null, onComplete = null) {
    this._seqCancelled = false;
    for (let i = 0; i < lines.length; i++) {
      if (this._seqCancelled) return;
      if (onLineStart) onLineStart(i);
      await new Promise((resolve) => {
        this.speak(lines[i], {
          ...options,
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

  // --- Speech Recognition (zh-CN) ---
  supportsRecognition() {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  startRecognition({ onResult, onError, onEnd }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onError) onError('เบราว์เซอร์นี้ไม่รองรับการตรวจจับเสียงพูด (แนะนำใช้ Microsoft Edge หรือ Google Chrome)');
      return false;
    }
    this.stopRecognition();

    const rec = new SR();
    rec.lang = 'zh-CN';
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
      const msgMap = {
        'not-allowed': 'กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์',
        'no-speech': 'ไม่ได้ยินเสียงพูด กรุณาลองพูดใกล้ไมค์อีกครั้ง',
        'network': 'การรู้จำเสียงพูดของ Chrome/Edge ต้องเชื่อมต่ออินเทอร์เน็ต (หากออฟไลน์ให้ใช้โหมดอัดเสียง Shadowing แทนครับ)',
      };
      if (onError) onError(msgMap[e.error] || `เกิดข้อผิดพลาดไมค์: ${e.error}`);
    };
    rec.onend = () => {
      if (onEnd) onEnd();
    };

    this.recognition = rec;
    try {
      rec.start();
      return true;
    } catch {
      if (onError) onError('ไม่สามารถเริ่มจับเสียงได้ กรุณาลองใหม่');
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

  // --- Microphone Recording for Shadowing ---
  async startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('เบราว์เซอร์ไม่รองรับการอัดเสียง');
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.audioChunks = [];
    this.mediaRecorder = new MediaRecorder(stream);
    this._activeStream = stream;

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.audioChunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  stopRecording() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(this.lastRecordingUrl);
        return;
      }
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        if (this.lastRecordingUrl) URL.revokeObjectURL(this.lastRecordingUrl);
        this.lastRecordingUrl = URL.createObjectURL(blob);
        if (this._activeStream) {
          this._activeStream.getTracks().forEach((t) => t.stop());
          this._activeStream = null;
        }
        resolve(this.lastRecordingUrl);
      };
      this.mediaRecorder.stop();
    });
  }
}

export const speechEngine = new SpeechEngine();
