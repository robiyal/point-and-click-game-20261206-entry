// audio.js — synthesized Web Audio sounds only (no audio files): click,
// dialogue blip, key jingle, letter rustle, win chime. Lazy init on gesture.
export class Synth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    }

    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;

    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.2;
    this.master.connect(this.ctx.destination);
    this.ready = true;

    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur = 0.1, type = "sine", vol = 0.2, when) {
    if (!this.ctx || !this.master) return;

    const t = Math.max(when ?? this.ctx.currentTime, this.ctx.currentTime);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  clickTick() {
    this.tone(660, 0.05, "square", 0.3);
  }

  dialogueBlip() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.tone(520, 0.06, "sine", 0.25, now);
    this.tone(520, 0.06, "sine", 0.25, now + 0.1);
  }

  keyJingle() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523, 659, 784].forEach((freq, i) => {
      this.tone(freq, 0.12, "sine", 0.25, now + i * 0.12);
    });
  }

  letterRustle() {
    if (!this.ctx || !this.master) return;

    const now = this.ctx.currentTime;
    const dur = 0.25;
    const buffer = this.ctx.createBuffer(
      1,
      Math.floor(this.ctx.sampleRate * dur),
      this.ctx.sampleRate
    );
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1500;
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    source.connect(filter).connect(gain).connect(this.master);
    source.start(now);
    source.stop(now + dur);
  }

  winChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523, 659, 784, 1046].forEach((freq, i) => {
      this.tone(freq, 0.2, "triangle", 0.25, now + i * 0.2);
    });
  }

  toggleMute() {
    this.muted = !this.muted;

    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(
        this.muted ? 0 : 0.2,
        this.ctx.currentTime
      );
    }

    return this.muted;
  }
}
