class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.jetGain = null;
    this.jetActive = false;
  }
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    const bufferSize = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.8;

    this.jetGain = this.ctx.createGain();
    this.jetGain.gain.value = 0;

    noise.connect(filter);
    filter.connect(this.jetGain);
    this.jetGain.connect(this.ctx.destination);
    noise.start();
  }
  setMuted(m) {
    this.muted = m;
    if (this.jetGain && this.ctx) {
      this.jetGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }
  setJetpack(active) {
    if (!this.ctx || !this.jetGain) return;
    const target = (active && !this.muted) ? 0.09 : 0;
    if (active !== this.jetActive || target === 0) {
      this.jetActive = active;
      this.jetGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
  }
  playTone(freqStart, freqEnd, duration, type = 'square', volume = 0.12) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
  click() { this.init(); this.playTone(580, 320, 0.06, 'triangle', 0.1); }
  jump() { this.playTone(220, 520, 0.14, 'sine', 0.13); }
  shoot() { this.playTone(760, 180, 0.1, 'sawtooth', 0.09); }
  reload() {
    this.playTone(300, 480, 0.08, 'triangle', 0.08);
    setTimeout(() => this.playTone(500, 720, 0.09, 'triangle', 0.09), 110);
  }
  hit() { this.playTone(190, 65, 0.1, 'square', 0.11); }
  explode() {
    this.playTone(140, 32, 0.35, 'sawtooth', 0.18);
    this.playTone(90, 28, 0.4, 'square', 0.12);
  }
  matchStart() {
    this.playTone(440, 440, 0.1, 'triangle', 0.12);
    setTimeout(() => this.playTone(554, 554, 0.1, 'triangle', 0.12), 110);
    setTimeout(() => this.playTone(659, 880, 0.28, 'triangle', 0.14), 220);
  }
  matchEnd() {
    this.playTone(659, 523, 0.2, 'triangle', 0.12);
    setTimeout(() => this.playTone(523, 392, 0.35, 'triangle', 0.14), 200);
  }
}
