class RetroWebAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  public volume = 0.8;

  private ensureContext(): AudioContext | null {
    if (this.muted || this.volume <= 0) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        this.ctx = new AudioCtor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    baseVolume: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    const vol = Math.max(0.002, baseVolume * this.volume);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  private playNoise(duration: number, baseVolume: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let held = 0;
    for (let i = 0; i < length; i++) {
      if (i % 4 === 0) held = Math.random() * 2 - 1;
      data[i] = held * (1 - i / length);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(baseVolume * this.volume, ctx.currentTime);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  public shoot() {
    this.playTone(880, 220, 0.09, 'square', 0.07);
  }

  public invaderHit() {
    this.playNoise(0.08, 0.11);
  }

  public playerHit() {
    this.playNoise(0.32, 0.16);
  }

  public ufoHit() {
    this.playTone(520, 1180, 0.22, 'square', 0.09);
  }

  public powerUp() {
    const notes = [523.25, 659.25, 1046.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, f, 0.06, 'square', 0.08);
      }, idx * 55);
    });
  }

  public step(index: number) {
    const freqs = [140, 125, 110, 98];
    const f = freqs[Math.abs(index) % freqs.length];
    this.playTone(f, f, 0.045, 'square', 0.04);
  }

  public waveClear() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, f, 0.08, 'square', 0.07);
      }, idx * 80);
    });
  }
}

export const retroAudio = new RetroWebAudio();
