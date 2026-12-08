export type AmbientSoundMode = "off" | "rain" | "brown" | "lofi";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: (AudioBufferSourceNode | OscillatorNode)[] = [];

  stop() {
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.activeSources = [];
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeNodes = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }

  start(mode: AmbientSoundMode, volume = 0.25) {
    this.stop();
    if (mode === "off" || typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = Math.max(0.02, Math.min(0.6, volume));
    master.connect(ctx.destination);
    this.masterGain = master;

    if (mode === "rain" || mode === "brown") {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (mode === "brown") {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 3.2;
        } else {
          data[i] = white * 0.45;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = mode === "rain" ? "bandpass" : "lowpass";
      filter.frequency.value = mode === "rain" ? 1100 : 320;
      filter.Q.value = mode === "rain" ? 0.65 : 0.7;

      source.connect(filter);
      filter.connect(master);
      source.start();

      this.activeSources.push(source);
      this.activeNodes.push(filter);
    } else if (mode === "lofi") {
      // Warm soft fifths pad
      const freqs = [130.81, 196.0, 246.94, 329.63];
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 520;
      filter.connect(master);
      this.activeNodes.push(filter);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        oscGain.gain.value = 0.08 / freqs.length;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        this.activeSources.push(osc);
        this.activeNodes.push(oscGain);
      });
    }
  }

  setVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0.02, Math.min(0.6, volume));
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
