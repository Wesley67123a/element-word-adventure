/**
 * Web Audio API 童話魔法合成音效引擎（零外部音檔依賴，支援靜音切換與英文單字發音）
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.2, gain = 0.14, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 隔空吸取發動：魔法上升光束音 + 輕盈豎琴 */
  playPull() {
    this.playTone({ freq: 340, endFreq: 960, type: 'sine', duration: 0.32, gain: 0.12 });
    this.playTone({ freq: 523.25, type: 'triangle', duration: 0.16, gain: 0.09, delay: 0.06 });
    this.playTone({ freq: 783.99, type: 'triangle', duration: 0.2, gain: 0.08, delay: 0.14 });
  }

  /** 收到正確方向元素：清脆晶體和弦 */
  playCollectOk() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', duration: 0.24, gain: 0.11, delay: idx * 0.055 });
    });
  }

  /** 收到干擾或順序不符元素：溫柔木琴提醒（不嚇小朋友） */
  playCollectWarn() {
    this.playTone({ freq: 392, endFreq: 311, type: 'triangle', duration: 0.2, gain: 0.12 });
    this.playTone({ freq: 311, endFreq: 261.6, type: 'sine', duration: 0.24, gain: 0.1, delay: 0.11 });
  }

  /** 魔法大門解鎖：童話大調勝利號角＋星光連音 */
  playGateUnlock() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    fanfare.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', duration: 0.38, gain: 0.13, delay: idx * 0.075 });
      this.playTone({ freq: f * 0.5, type: 'sine', duration: 0.42, gain: 0.08, delay: idx * 0.075 });
    });
  }

  /** 踏入傳送門過關：夢幻傳送滑音 */
  playLevelClear() {
    this.playTone({ freq: 440, endFreq: 1320, type: 'sine', duration: 0.48, gain: 0.11 });
    const chord = [587.33, 739.99, 880, 1174.66];
    chord.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', duration: 0.5, gain: 0.1, delay: 0.18 + idx * 0.07 });
    });
  }

  /** 退回上一步 */
  playUndo() {
    this.playTone({ freq: 620, endFreq: 370, type: 'sine', duration: 0.18, gain: 0.1 });
  }

  /** 提示閃亮音效 */
  playHint() {
    this.playTone({ freq: 698.46, type: 'sine', duration: 0.16, gain: 0.1 });
    this.playTone({ freq: 1046.5, type: 'triangle', duration: 0.26, gain: 0.1, delay: 0.08 });
  }

  /** 一般按鈕輕觸 */
  playClick() {
    this.playTone({ freq: 580, endFreq: 720, type: 'sine', duration: 0.07, gain: 0.07 });
  }

  /** 使用瀏覽器內建語音朗讀過關英文單字 */
  speakWord(word) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word.toLowerCase());
      utter.lang = 'en-US';
      utter.rate = 0.88;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  }
}
