// audio.js — synthesized Web Audio only, no sound files: click, dialogue
// blip, key jingle, letter rustle, win chime. The context is created lazily
// on the first user gesture so the page never needs autoplay permission,
// and every sound is a short note with a fast attack and an exponential
// fade through one quiet master gain.
export class Synth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.2;
    this.master.connect(this.ctx.destination);
    this.ready = true;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  // One short note, starting `delay` seconds from now (relative delays,
  // not absolute times, so a melody is just a list of offsets).
  note(freq, dur, type, vol, delay) {
    if (!this.ctx || !this.master) return;
    const start = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  clickTick() {
    this.note(660, 0.05, 'square', 0.3, 0);
  }

  dialogueBlip() {
    if (!this.ctx) return;
    this.note(520, 0.06, 'sine', 0.25, 0);
    this.note(520, 0.06, 'sine', 0.25, 0.1);
  }

  keyJingle() {
    if (!this.ctx) return;
    [523, 659, 784].forEach((f, i) => this.note(f, 0.12, 'sine', 0.25, i * 0.12));
  }

  letterRustle() {
    if (!this.ctx || !this.master) return;
    const dur = 0.25;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
    src.stop(now + dur);
  }

  winChime() {
    if (!this.ctx) return;
    [523, 659, 784, 1046].forEach((f, i) => this.note(f, 0.2, 'triangle', 0.25, i * 0.2));
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.2, this.ctx.currentTime);
    }
    return this.muted;
  }
}
