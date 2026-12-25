// Real-Time Microphone Pitch Detector (Autocorrelation) & Mandarin Tone Contour Evaluator
// Supports live SVG curve updates while speaking + iOS Safari AudioContext/MIME safety
import { pickSupportedAudioMime } from './speech.js';

export function detectPitchHz(buffer, sampleRate) {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.018) return null;

  const minLag = Math.floor(sampleRate / 480);
  const maxLag = Math.min(Math.floor(sampleRate / 75), Math.floor(size / 2));

  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let num = 0;
    let denA = 0;
    let denB = 0;
    for (let i = 0; i < size - lag; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      num += a * b;
      denA += a * a;
      denB += b * b;
    }
    const denom = Math.sqrt(denA * denB);
    const corr = denom > 0 ? num / denom : 0;
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestCorr < 0.72 || bestLag <= 0) return null;
  return sampleRate / bestLag;
}

export function smoothPitchSeries(hzPoints) {
  if (!hzPoints || hzPoints.length < 3) return hzPoints || [];
  const out = [];
  for (let i = 0; i < hzPoints.length; i++) {
    const prev = hzPoints[Math.max(0, i - 1)];
    const curr = hzPoints[i];
    const next = hzPoints[Math.min(hzPoints.length - 1, i + 1)];
    const sorted = [prev, curr, next].sort((a, b) => a - b);
    out.push(sorted[1]);
  }
  return out;
}

export function buildContourSvgPath(rawHzPoints, targetTone) {
  const pts = smoothPitchSeries(rawHzPoints).filter((v) => Number.isFinite(v) && v >= 75 && v <= 480);
  if (pts.length < 2) return '';
  const sorted = [...pts].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const semis = pts.map((hz) => 12 * Math.log2(hz / median));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const yCenter = targetTone === 1 ? 32 : targetTone === 3 ? 84 : 64;
  return semis
    .map((st, idx) => {
      const x = 20 + (idx / (semis.length - 1)) * 120;
      const y = clamp(yCenter - st * 6.2, 18, 112);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function evaluateToneContour(rawHzPoints, targetTone) {
  const pts = smoothPitchSeries(rawHzPoints).filter((v) => Number.isFinite(v) && v >= 75 && v <= 480);
  if (pts.length < 4) {
    return {
      ok: false,
      svgPath: '',
      feedback: 'เสียงสั้นเกินไปหรือไม่ชัดครับ ลองกดพูดลากเสียงให้ชัดขึ้นอีกนิด (ประมาณ 0.5–1 วินาที)',
    };
  }

  const sorted = [...pts].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const semis = pts.map((hz) => 12 * Math.log2(hz / median));

  const n = semis.length;
  const third = Math.max(1, Math.floor(n / 3));
  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const startAvg = avg(semis.slice(0, third));
  const midAvg = avg(semis.slice(third, n - third));
  const endAvg = avg(semis.slice(n - third));
  const minVal = Math.min(...semis);
  const maxVal = Math.max(...semis);
  const span = maxVal - minVal;
  const delta = endAvg - startAvg;
  const svgPath = buildContourSvgPath(pts, targetTone);

  let ok = false;
  let feedback = '';

  if (targetTone === 1) {
    // High & flat: strict flatness
    if (Math.abs(delta) <= 1.8 && span <= 3.8) {
      ok = true;
      feedback = 'เยี่ยมมาก! เสียงนิ่งเรียบคงที่ตรงทรงเสียงที่ 1 (55) เลยครับ';
    } else if (delta > 1.8) {
      feedback = 'เสียงตอนท้ายพุ่งขึ้นคล้ายเสียง 2 ครับ ลองลากเสียงสูงให้ "นิ่งเรียบ" ตั้งแต่ต้นจนจบ';
    } else {
      feedback = 'เสียงตกลงช่วงท้ายคล้ายเสียง 4 ครับ ลองเกร็งเสียงสูงไว้ให้นิ่งสม่ำเสมอ';
    }
  } else if (targetTone === 2) {
    if (delta >= 1.8) {
      ok = true;
      feedback = 'ยอดเยี่ยม! เสียงพุ่งขึ้นชัดเจน ตรงทรงเสียงที่ 2 (35) แล้วครับ';
    } else if (delta <= -1.2) {
      feedback = 'เสียงยังตกลงอยู่ครับ ลองนึกถึงตอนถามว่า "ห๊ะ?" ให้เสียงพุ่งขึ้นสูงทันที';
    } else {
      feedback = 'เสียงยังค่อนข้างเรียบอยู่ ลองยกปลายเสียงพุ่งขึ้นให้ชัดกว่านี้อีกนิดครับ';
    }
  } else if (targetTone === 3) {
    // Tighter Tone 3 check: must dip below both start & end (214) OR stay distinctly low-dipping without sharp Tone-4 fall
    const isSharpFall = startAvg - endAvg >= 2.2 && midAvg >= endAvg + 0.5;
    const dippedInMiddle = midAvg < startAvg - 0.9 && midAvg < endAvg - 0.5;
    const lowCreakDip = minVal <= -2.0 && !isSharpFall;
    if (!isSharpFall && (dippedInMiddle || lowCreakDip)) {
      ok = true;
      feedback = 'ดีมาก! กดเสียงลงต่ำลึกได้ทรงเสียงที่ 3 (214) แล้วครับ';
    } else if (isSharpFall) {
      feedback = 'เสียงนี้ตกตรงๆ คล้ายเสียง 4 ครับ เสียง 3 ต้อง "กดต่ำลึกช่วงกลาง" ไม่ใช่ตกห้วนลงมา';
    } else {
      feedback = 'เสียงยังไม่ค่อยจมลงต่ำ ลองกดเสียงลงลึกๆ ในลำคอช่วงกลางคำแล้วค่อยคลายขึ้นนิดหน่อยครับ';
    }
  } else if (targetTone === 4) {
    if (delta <= -1.8) {
      ok = true;
      feedback = 'เป๊ะมาก! เสียงตกลงเร็วและคมชัด ตรงทรงเสียงที่ 4 (51) เลยครับ';
    } else if (delta >= 1.2) {
      feedback = 'เสียงพุ่งขึ้นแทนที่จะตกครับ ลองเริ่มสูงแล้วกดตกลงเร็วๆ เหมือนสั่งว่า "หยุด!"';
    } else {
      feedback = 'เสียงยังไม่ตกชัดพอ ลองขึ้นต้นให้สูงกว่านี้แล้วทิ้งเสียงลงต่ำทันทีครับ';
    }
  } else {
    ok = true;
    feedback = 'ออกเสียงสั้นเบาได้ดีครับ!';
  }

  return { ok, svgPath, feedback, sampleCount: pts.length };
}

/**
 * Capture ~1.9 seconds of microphone audio with LIVE SVG curve callback every ~45ms
 * and iOS Safari-safe AudioContext creation + MIME-safe MediaRecorder playback.
 */
export async function recordAndAnalyzeTone(targetTone, durationMs = 1900, { onProgress = null, onLivePath = null } = {}) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('เบราว์เซอร์ไม่รองรับการใช้ไมโครโฟน');
  }

  // Create & resume AudioContext synchronously inside user click handler (required on iOS Safari)
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    ctx.close().catch(() => {});
    throw err;
  }

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);

  const chunks = [];
  let recorder = null;
  const mimeType = pickSupportedAudioMime();
  if (typeof MediaRecorder !== 'undefined') {
    recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.start();
  }

  const buffer = new Float32Array(analyser.fftSize);
  const hzPoints = [];
  const startedAt = performance.now();

  await new Promise((resolve) => {
    const timer = setInterval(() => {
      const elapsed = performance.now() - startedAt;
      analyser.getFloatTimeDomainData(buffer);
      const hz = detectPitchHz(buffer, ctx.sampleRate);
      if (hz) {
        hzPoints.push(hz);
        if (onLivePath && hzPoints.length >= 2) {
          onLivePath(buildContourSvgPath(hzPoints, targetTone));
        }
      }
      if (onProgress) onProgress(Math.min(100, Math.round((elapsed / durationMs) * 100)));
      if (elapsed >= durationMs) {
        clearInterval(timer);
        resolve();
      }
    }, 45);
  });

  let audioUrl = null;
  if (recorder && recorder.state !== 'inactive') {
    const actualMime = recorder.mimeType || mimeType || 'audio/mp4';
    audioUrl = await new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: actualMime });
        resolve(URL.createObjectURL(blob));
      };
      recorder.stop();
    });
  }

  stream.getTracks().forEach((t) => t.stop());
  await ctx.close().catch(() => {});

  const result = evaluateToneContour(hzPoints, targetTone);
  return { ...result, audioUrl };
}
