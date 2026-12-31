export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = true;
  private volume: number = 0.75;
  private analyser: AnalyserNode | null = null;

  // Ambient synth loop
  private ambientGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private isPlayingAmbient: boolean = false;
  private oscillators: OscillatorNode[] = [];

  private listeners: Set<() => void> = new Set();

  constructor() {
    // Lazy initialized on first user gesture
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } catch {
      console.warn('Web Audio API not supported in current environment');
    }
  }

  public subscribe(cb: () => void) {
    this.listeners.add(cb);
    return () => { this.listeners.delete(cb); };
  }

  private notify() {
    this.listeners.forEach(cb => {
      try { cb(); } catch { /* ignore */ }
    });
  }

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(64);
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.ctx && this.masterGain && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    this.notify();
  }

  public toggleMute(): boolean {
    this.init();
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    } else {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      if (!this.isPlayingAmbient) {
        this.startAmbient();
      }
    }
    this.notify();
    return !this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /* =========================================================================
     GLOBAL AMBIENT CHORD SYNTH
     ========================================================================= */

  public startAmbient() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isPlayingAmbient) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      this.isPlayingAmbient = true;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 2.5);

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(480, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(3.5, this.ctx.currentTime);

      this.ambientGain.connect(this.filterNode);
      this.filterNode.connect(this.masterGain);

      // Warm ambient synth chords: D minor 9th (D2, A2, F3, C4, E4)
      const freqs = [73.42, 110.0, 174.61, 261.63, 329.63];
      this.oscillators = freqs.map((f, i) => {
        const osc = this.ctx!.createOscillator();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, this.ctx!.currentTime);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 12, this.ctx!.currentTime);

        const subGain = this.ctx!.createGain();
        subGain.gain.setValueAtTime(0.12 / freqs.length, this.ctx!.currentTime);
        osc.connect(subGain);
        subGain.connect(this.ambientGain!);

        osc.start();
        return osc;
      });
    } catch (e) {
      console.warn('Ambient synth error', e);
    }
  }

  public stopAmbient() {
    if (!this.ctx || !this.ambientGain || !this.isPlayingAmbient) return;
    try {
      this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, this.ctx.currentTime);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
      setTimeout(() => {
        this.oscillators.forEach(o => {
          try { o.stop(); o.disconnect(); } catch { /* ignore */ }
        });
        this.oscillators = [];
        this.isPlayingAmbient = false;
      }, 800);
    } catch {
      this.isPlayingAmbient = false;
    }
  }

  /* =========================================================================
     UI INTERACTION SOUND EFFECTS
     ========================================================================= */

  public playClick(freq = 800) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.4, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {
      /* ignore */
    }
  }

  public playBeep(pitch = 1200) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.11);
    } catch {
      /* ignore */
    }
  }

  public playLampSwitch(isOn: boolean) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isOn ? 520 : 340, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(isOn ? 780 : 180, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch {
      /* ignore */
    }
  }
}

export const sound = new SoundEngine();
