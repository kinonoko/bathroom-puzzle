/* =====================================================================
   1. Web Audio API 純程式音效與動態 BGM 系統
   ===================================================================== */
const SoundManager = {
  ctx: null,
  masterGain: null,
  enabled: true,
  bgmStarted: false,
  bgmNodes: [],
  truthDissonanceGain: null, // 用來控制「真相 >= 70%」時冒出來的不和諧音

  // 啟動錄音室總控台（必須在使用者點擊按鈕後呼叫）
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 1 : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  // 開關靜音（連背景 BGM 也會一起即時靜音！）
  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? 1 : 0, this.ctx.currentTime, 0.05);
    }
    return this.enabled;
  },

  // ── 動態環境 BGM（低頻壓迫嗡鳴 + 真相值變調層）──
  startAmbientBGM() {
    if (!this.ctx || this.bgmStarted) return;
    this.bgmStarted = true;

    try {
      // 低通濾波器：削掉太刺耳的高頻，留下悶在浴室裡的低頻壓迫感
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      filter.connect(this.masterGain);

      // 主音層：兩個只差 1.5Hz 的鋸齒波，會產生緩慢詭異的「波動感」
      const baseGain = this.ctx.createGain();
      baseGain.gain.value = 0.035;
      baseGain.connect(filter);

      [55, 56.5].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        osc.connect(baseGain);
        osc.start();
        this.bgmNodes.push(osc);
      });

      // 不和諧變調層：平時靜音（0），真相 >= 70% 變成「浴逝」時拉高音量
      this.truthDissonanceGain = this.ctx.createGain();
      this.truthDissonanceGain.gain.value = 0;
      this.truthDissonanceGain.connect(this.masterGain);

      // 小二度不和諧音 + 細微高頻耳鳴
      [58.27, 1480].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'sine';
        osc.frequency.value = freq;
        const subGain = this.ctx.createGain();
        subGain.gain.value = idx === 0 ? 0.03 : 0.008;
        osc.connect(subGain);
        subGain.connect(this.truthDissonanceGain);
        osc.start();
        this.bgmNodes.push(osc);
      });
    } catch (e) {}
  },

  // 切換「浴逝」高真相值 BGM 狀態
  setTruthHighBGM(isHigh) {
    if (!this.ctx || !this.truthDissonanceGain) return;
    try {
      this.truthDissonanceGain.gain.setTargetAtTime(isHigh ? 1 : 0, this.ctx.currentTime, 0.8);
    } catch (e) {}
  },

  // 1. 開始遊戲：復古 07:00 電子鬧鐘「嗶-嗶-嗶！」
  playGameStart() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.18, 0.36].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1046, now + offset);
        gain.gain.setValueAtTime(0.08, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
    } catch (e) {}
  },

  // 2. 打字機微音
  playTypeTick() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150 + Math.random() * 45, t);
      gain.gain.setValueAtTime(0.025, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  },

  // 3. 水滴聲（原理：頻率快速往下滑落模擬水珠落水）
  playWaterDrip() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980 + Math.random() * 120, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.11);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    } catch (e) {}
  },

  // 4. 死亡衝擊音（低頻墜落 + 白噪音斷音）
  playDeathSound() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // 低頻重擊
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(22, t + 0.85);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.9);

      // 白噪音衝擊（隨機亂數填滿音訊緩衝區）
      const bufferSize = this.ctx.sampleRate * 0.25;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      noise.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      noise.start(t);
    } catch (e) {}
  },

  // 5. 心跳聲（咚—咚）
  playHeartbeat() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.22].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 70 : 58, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.16);
        gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.15, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      });
    } catch (e) {}
  },

  // 6. 甦醒短音
  playAwakenChime() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(480, t + 0.45);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    } catch (e) {}
  },

  // 7. 質變為「浴逝」時的故障雜訊
  playGlitchBurst() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(80, t);
      osc.frequency.setValueAtTime(440, t + 0.06);
      osc.frequency.setValueAtTime(110, t + 0.14);
      osc.frequency.setValueAtTime(620, t + 0.22);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    } catch (e) {}
  }
};
