export class SoundEngine {
  constructor() { this.context = null; this.muted = false; this.timer = null; this.note = 0; }
  init() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.context = new Context(); this.gain = this.context.createGain();
      this.gain.gain.value = this.muted ? 0 : 0.2; this.gain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    this.startMusic();
  }
  tone(frequency, duration = 0.15, type = 'sine', end = frequency, delay = 0, volume = 0.4) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator(), envelope = this.context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
    envelope.gain.setValueAtTime(0.001, now); envelope.gain.linearRampToValueAtTime(volume, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(envelope); envelope.connect(this.gain); oscillator.start(now); oscillator.stop(now + duration + 0.02);
  }
  playGobble() { for (let i = 0; i < 6; i++) this.tone(i % 2 ? 180 : 105, 0.075, 'triangle', 85, i * 0.07); }
  playJump() { this.tone(260, 0.19, 'square', 630, 0, 0.15); }
  playPickup() { this.tone(660, 0.1, 'sine', 880); this.tone(990, 0.13, 'sine', 1320, 0.08); }
  playDash() {
    if (!this.context || this.muted) return;
    const buffer = this.context.createBuffer(1, this.context.sampleRate * 0.3, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = this.context.createBufferSource(), filter = this.context.createBiquadFilter();
    source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = 1300;
    source.connect(filter); filter.connect(this.gain); source.start();
  }
  playThud() { this.tone(110, 0.13, 'triangle', 35); }
  playSwish() { this.tone(900, 0.18, 'triangle', 120, 0, 0.1); }
  playYell() { this.tone(170, 0.28, 'sawtooth', 85, 0, 0.25); }
  playCaught() { this.stopMusic(); [330, 277, 220, 110].forEach((f, i) => this.tone(f, 0.35, 'triangle', f * 0.8, i * 0.2)); }
  playEscape() { this.stopMusic(); [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'triangle', f, i * 0.13)); }
  startMusic() {
    if (this.timer || !this.context) return;
    this.timer = setInterval(() => {
      const bass = [131, 131, 175, 196], melody = [523, 659, 587, 392, 440, 523, 392, 330];
      this.tone(bass[Math.floor(this.note / 2) % 4], 0.2, 'triangle', undefined, 0, 0.12);
      this.tone(melody[this.note % 8], 0.12, 'sine', undefined, 0.05, 0.09); this.note++;
    }, 310);
  }
  stopMusic() { clearInterval(this.timer); this.timer = null; }
  setMuted(value) { this.muted = value; if (this.gain) this.gain.gain.value = value ? 0 : 0.2; }
}
