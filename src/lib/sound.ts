// Synthesizes Baseline's select + 5 pitch-varied tap UI cues via Web Audio API (no external MP3 hotlinks).
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastTapAt = 0;
  private tapCursor = 0;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private listeners = new Set<(enabled: boolean) => void>();

  isEnabled(): boolean {
    return this.enabled;
  }

  subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    for (const fn of this.listeners) fn(this.enabled);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.startAmbient();
      this.playSelect(true);
    } else {
      this.stopAmbient();
    }
    this.notify();
    return this.enabled;
  }

  private startAmbient() {
    const ctx = this.ctx;
    if (!ctx || this.ambientGain) return;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    const freqs = [55, 82.41, 110.2];
    const oscs = freqs.map((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.55 : 0.22, ctx.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    filter.connect(master);
    master.connect(ctx.destination);
    this.ambientGain = master;
    this.ambientOscs = oscs;
  }

  private stopAmbient() {
    const ctx = this.ctx;
    const gain = this.ambientGain;
    const oscs = this.ambientOscs;
    this.ambientGain = null;
    this.ambientOscs = [];
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    window.setTimeout(() => {
      for (const osc of oscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // already stopped
        }
      }
      gain.disconnect();
    }, 400);
  }

  // Emulates tap_01..tap_05 soft mechanical clicks with subtle pitch variance
  playTap() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTapAt < 45) return;
    this.lastTapAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const pitches = [620, 690, 740, 660, 790];
    const freq = pitches[this.tapCursor % pitches.length];
    this.tapCursor += 1;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.42, t + 0.032);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.4, t);
    filter.Q.setValueAtTime(1.6, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.045, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.045);
  }

  // Emulates select.mp3 crisp two-layer harmonic click
  playSelect(force = false) {
    if (!this.enabled && !force) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const notes = [
      { f: 440, delay: 0, dur: 0.09, amp: 0.055 },
      { f: 659.25, delay: 0.025, dur: 0.11, amp: 0.038 },
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, t + n.delay);
      osc.frequency.exponentialRampToValueAtTime(n.f * 0.88, t + n.delay + n.dur);

      gain.gain.setValueAtTime(0.0001, t + n.delay);
      gain.gain.exponentialRampToValueAtTime(n.amp, t + n.delay + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + n.delay + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + n.delay);
      osc.stop(t + n.delay + n.dur + 0.01);
    }
  }

  // Subtle filtered whoosh for slide-over drawers / chapter swaps
  playDrawer(open: boolean) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(open ? 380 : 920, t);
    filter.frequency.exponentialRampToValueAtTime(open ? 1150 : 280, t + 0.13);
    filter.Q.setValueAtTime(1.4, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.032, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t);
  }
}

export const sound = new SoundEngine();
