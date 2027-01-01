// Sound Engine for Cyber Arcade
// Web Audio API based procedural sound generation with asset loading support

type SoundCategory = "ui" | "ambient" | "effects" | "music" | "voice";

interface SoundAsset {
  id: string;
  category: SoundCategory;
  url?: string;
  generator?: () => AudioBuffer;
  volume: number;
  loop: boolean;
  spatial?: boolean;
}

interface PlayingSound {
  id: string;
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  pannerNode?: PannerNode;
  startTime: number;
  loop: boolean;
}

interface SoundEngineConfig {
  masterVolume: number;
  categoryVolumes: Record<SoundCategory, number>;
  maxConcurrentSounds: number;
  enableSpatialAudio: boolean;
  listenerPosition: { x: number; y: number; z: number };
}

const DEFAULT_CONFIG: SoundEngineConfig = {
  masterVolume: 0.7,
  categoryVolumes: {
    ui: 0.8,
    ambient: 0.4,
    effects: 0.7,
    music: 0.5,
    voice: 0.9,
  },
  maxConcurrentSounds: 32,
  enableSpatialAudio: true,
  listenerPosition: { x: 0, y: 0, z: 0 },
};

export class SoundEngine {
  private audioContext: AudioContext | null = null;
  private config: SoundEngineConfig = { ...DEFAULT_CONFIG };
  private assets: Map<string, SoundAsset> = new Map();
  private buffers: Map<string, AudioBuffer> = new Map();
  private playingSounds: Map<string, PlayingSound> = new Map();
  private masterGain: GainNode | null = null;
  private categoryGains: Map<SoundCategory, GainNode> = new Map();
  private listener: AudioListener | null = null;
  private soundIdCounter = 0;
  private suspended = false;
  private resumePromise: Promise<void> | null = null;

  // Procedural sound generators
  private generators: Map<string, () => AudioBuffer> = new Map();

  constructor() {
    if (typeof window !== "undefined") {
      this.initAudioContext();
      this.registerProceduralGenerators();
    }
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = this.config.masterVolume;
      this.masterGain.connect(this.audioContext.destination);

      this.listener = this.audioContext.listener;

      // Create category gain nodes
      (["ui", "ambient", "effects", "music", "voice"] as SoundCategory[]).forEach((cat) => {
        const gain = this.audioContext!.createGain();
        gain.gain.value = this.config.categoryVolumes[cat];
        gain.connect(this.masterGain!);
        this.categoryGains.set(cat, gain);
      });

      // Handle autoplay policy
      document.addEventListener("click", () => this.resume(), { once: true });
      document.addEventListener("keydown", () => this.resume(), { once: true });
    } catch (error) {
      console.warn("Web Audio API not supported:", error);
    }
  }

  async resume(): Promise<void> {
    if (this.resumePromise) return this.resumePromise;

    this.resumePromise = (async () => {
      if (this.audioContext?.state === "suspended") {
        await this.audioContext.resume();
        this.suspended = false;
      }
    })();

    return this.resumePromise;
  }

  private registerProceduralGenerators() {
    // UI Sounds
    this.generators.set("click", () => this.generateClick());
    this.generators.set("hover", () => this.generateHover());
    this.generators.set("success", () => this.generateSuccess());
    this.generators.set("error", () => this.generateError());
    this.generators.set("warning", () => this.generateWarning());
    this.generators.set("notification", () => this.generateNotification());
    this.generators.set("typing", () => this.generateTyping());

    // Game Effects
    this.generators.set("trap-trigger", () => this.generateTrapTrigger());
    this.generators.set("trap-dodge", () => this.generateTrapDodge());
    this.generators.set("alarm", () => this.generateAlarm());
    this.generators.set("explosion", () => this.generateExplosion());
    this.generators.set("scan", () => this.generateScan());
    this.generators.set("data-transfer", () => this.generateDataTransfer());
    this.generators.set("terminal-bell", () => this.generateTerminalBell());
    this.generators.set("level-up", () => this.generateLevelUp());
    this.generators.set("achievement", () => this.generateAchievement());

    // Ambient
    this.generators.set("office-hum", () => this.generateOfficeHum());
    this.generators.set("server-room", () => this.generateServerRoom());
    this.generators.set("cyber-ambient", () => this.generateCyberAmbient());

    // Music stingers
    this.generators.set("mission-start", () => this.generateMissionStart());
    this.generators.set("mission-complete", () => this.generateMissionComplete());
    this.generators.set("mission-fail", () => this.generateMissionFail());
    this.generators.set("boss-encounter", () => this.generateBossEncounter());
  }

  // Procedural Sound Generators
  private generateTone(
    frequency: number,
    duration: number,
    type: OscillatorType = "sine",
    envelope?: { attack: number; decay: number; sustain: number; release: number }
  ): AudioBuffer {
    if (!this.audioContext) throw new Error("AudioContext not initialized");

    const sampleRate = this.audioContext.sampleRate;
    const length = Math.ceil(sampleRate * duration);
    const buffer = this.audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const env = envelope || { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.1 };
    const attackSamples = Math.ceil(env.attack * sampleRate);
    const decaySamples = Math.ceil(env.decay * sampleRate);
    const releaseSamples = Math.ceil(env.release * sampleRate);
    const sustainStart = attackSamples + decaySamples;
    const sustainEnd = length - releaseSamples;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let amplitude = 1;

      // Envelope
      if (i < attackSamples) {
        amplitude = i / attackSamples;
      } else if (i < sustainStart) {
        amplitude = 1 - (1 - env.sustain) * ((i - attackSamples) / decaySamples);
      } else if (i >= sustainEnd) {
        amplitude = env.sustain * (1 - (i - sustainEnd) / releaseSamples);
      } else {
        amplitude = env.sustain;
      }

      // Oscillator
      let sample = 0;
      switch (type) {
        case "sine":
          sample = Math.sin(2 * Math.PI * frequency * t);
          break;
        case "square":
          sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
          break;
        case "sawtooth":
          sample = 2 * (t * frequency - Math.floor(t * frequency + 0.5));
          break;
        case "triangle":
          sample = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
          break;
      }

      data[i] = sample * amplitude;
    }

    return buffer;
  }

  private generateNoise(duration: number, color: "white" | "pink" | "brown" = "white"): AudioBuffer {
    if (!this.audioContext) throw new Error("AudioContext not initialized");

    const sampleRate = this.audioContext.sampleRate;
    const length = Math.ceil(sampleRate * duration);
    const buffer = this.audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      let sample = Math.random() * 2 - 1;

      if (color === "pink") {
        // Simple pink noise approximation
        sample = (sample + lastOut) * 0.5;
        lastOut = sample;
      } else if (color === "brown") {
        // Brown noise (more low frequency)
        sample = (sample + lastOut * 2) / 3;
        lastOut = sample;
      }

      data[i] = sample;
    }

    return buffer;
  }

  private applyFilter(buffer: AudioBuffer, type: BiquadFilterType, frequency: number, Q = 1): AudioBuffer {
    if (!this.audioContext) throw new Error("AudioContext not initialized");

    // Create offline context to apply filter
    const offlineCtx = new OfflineAudioContext(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = buffer;

    const filter = offlineCtx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = Q;

    source.connect(filter);
    filter.connect(offlineCtx.destination);
    source.start(0);

    // This is async, so we'll return the original for now
    // In a real implementation, you'd use await offlineCtx.startRendering()
    return buffer;
  }

  // UI Sound Generators
  private generateClick(): AudioBuffer {
    return this.generateTone(800, 0.05, "square", { attack: 0.001, decay: 0.02, sustain: 0, release: 0.02 });
  }

  private generateHover(): AudioBuffer {
    return this.generateTone(1200, 0.03, "sine", { attack: 0.005, decay: 0.02, sustain: 0, release: 0.01 });
  }

  private generateSuccess(): AudioBuffer {
    const ctx = this.audioContext!;
    const buffer1 = this.generateTone(523.25, 0.15, "sine", { attack: 0.01, decay: 0.05, sustain: 0.3, release: 0.1 });
    const buffer2 = this.generateTone(659.25, 0.15, "sine", { attack: 0.01, decay: 0.05, sustain: 0.3, release: 0.1 });
    const buffer3 = this.generateTone(783.99, 0.25, "sine", { attack: 0.01, decay: 0.05, sustain: 0.3, release: 0.15 });

    // Mix them
    const length = buffer3.length;
    const mixed = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = mixed.getChannelData(0);

    const d1 = buffer1.getChannelData(0);
    const d2 = buffer2.getChannelData(0);
    const d3 = buffer3.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const v1 = i < d1.length ? d1[i] : 0;
      const v2 = i < d2.length ? d2[i] : 0;
      const v3 = d3[i];
      data[i] = (v1 + v2 + v3) * 0.3;
    }

    return mixed;
  }

  private generateError(): AudioBuffer {
    return this.generateTone(200, 0.3, "sawtooth", { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.15 });
  }

  private generateWarning(): AudioBuffer {
    const ctx = this.audioContext!;
    const buffer1 = this.generateTone(440, 0.1, "square", { attack: 0.01, decay: 0.05, sustain: 0, release: 0.05 });
    const buffer2 = this.generateTone(440, 0.1, "square", { attack: 0.01, decay: 0.05, sustain: 0, release: 0.05 });

    const length = Math.max(buffer1.length, buffer2.length);
    const mixed = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = mixed.getChannelData(0);

    const d1 = buffer1.getChannelData(0);
    const d2 = buffer2.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const v1 = i < d1.length ? d1[i] : 0;
      const v2 = i >= 0.15 * ctx.sampleRate && i < d2.length + 0.15 * ctx.sampleRate ? d2[i - Math.floor(0.15 * ctx.sampleRate)] : 0;
      data[i] = (v1 + v2) * 0.4;
    }

    return mixed;
  }

  private generateNotification(): AudioBuffer {
    const ctx = this.audioContext!;
    const buffer1 = this.generateTone(659.25, 0.1, "sine", { attack: 0.01, decay: 0.05, sustain: 0.2, release: 0.05 });
    const buffer2 = this.generateTone(880, 0.1, "sine", { attack: 0.01, decay: 0.05, sustain: 0.2, release: 0.05 });

    const length = Math.max(buffer1.length, buffer2.length);
    const mixed = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = mixed.getChannelData(0);

    const d1 = buffer1.getChannelData(0);
    const d2 = buffer2.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const v1 = i < d1.length ? d1[i] : 0;
      const v2 = i >= 0.05 * ctx.sampleRate && i < d2.length + 0.05 * ctx.sampleRate ? d2[i - Math.floor(0.05 * ctx.sampleRate)] : 0;
      data[i] = (v1 + v2) * 0.4;
    }

    return mixed;
  }

  private generateTyping(): AudioBuffer {
    // Very short click with slight pitch variation
    const freq = 1000 + Math.random() * 400;
    return this.generateTone(freq, 0.02, "square", { attack: 0.001, decay: 0.01, sustain: 0, release: 0.005 });
  }

  // Game Effect Generators
  private generateTrapTrigger(): AudioBuffer {
    const ctx = this.audioContext!;
    // Descending alarm tone
    const duration = 0.5;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const freq = 800 - 400 * t; // Descending from 800 to 400 Hz
      const amplitude = Math.exp(-t * 3) * 0.5;
      data[i] = Math.sin(2 * Math.PI * freq * t) * amplitude;
    }

    return buffer;
  }

  private generateTrapDodge(): AudioBuffer {
    // Ascending positive tone
    const ctx = this.audioContext!;
    const duration = 0.4;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const freq = 400 + 600 * t; // Ascending from 400 to 1000 Hz
      const amplitude = Math.exp(-t * 2) * 0.4;
      data[i] = Math.sin(2 * Math.PI * freq * t) * amplitude;
    }

    return buffer;
  }

  private generateAlarm(): AudioBuffer {
    const ctx = this.audioContext!;
    // Pulsing alarm
    const duration = 2;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const pulse = Math.sin(2 * Math.PI * 3 * t) > 0 ? 1 : 0; // 3 Hz pulse
      const freq = 600 + 200 * Math.sin(2 * Math.PI * 0.5 * t); // Wobble
      const amplitude = pulse * 0.4 * Math.exp(-t * 0.5);
      data[i] = Math.sin(2 * Math.PI * freq * t) * amplitude;
    }

    return buffer;
  }

  private generateExplosion(): AudioBuffer {
    const ctx = this.audioContext!;
    const noise = this.generateNoise(1.5, "brown");
    const data = noise.getChannelData(0);

    // Apply explosive envelope
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const envelope = Math.exp(-t * 4) * (1 - Math.exp(-t * 50));
      data[i] *= envelope * 0.5;
    }

    return noise;
  }

  private generateScan(): AudioBuffer {
    const ctx = this.audioContext!;
    const duration = 0.8;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const freq = 200 + 2000 * t; // Fast sweep
      const amplitude = 0.3 * Math.exp(-t * 2);
      data[i] = Math.sin(2 * Math.PI * freq * t) * amplitude;
    }

    return buffer;
  }

  private generateDataTransfer(): AudioBuffer {
    const ctx = this.audioContext!;
    const duration = 1;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      // Digital-sounding bursts
      const burst = Math.sin(2 * Math.PI * 50 * t) > 0.9 ? 1 : 0;
      const freq = 1200 + Math.sin(2 * Math.PI * 8 * t) * 400;
      const amplitude = burst * 0.2 * Math.exp(-t * 1);
      data[i] = Math.sin(2 * Math.PI * freq * t) * amplitude;
    }

    return buffer;
  }

  private generateTerminalBell(): AudioBuffer {
    return this.generateTone(1760, 0.3, "sine", { attack: 0.001, decay: 0.2, sustain: 0.1, release: 0.1 });
  }

  private generateLevelUp(): AudioBuffer {
    const ctx = this.audioContext!;
    // Major chord arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const noteDuration = 0.12;
    const totalDuration = notes.length * noteDuration + 0.2;
    const length = Math.ceil(ctx.sampleRate * totalDuration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    notes.forEach((freq, noteIndex) => {
      const start = Math.floor(noteIndex * noteDuration * ctx.sampleRate);
      const noteLength = Math.floor(noteDuration * ctx.sampleRate);

      for (let i = 0; i < noteLength && start + i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 8) * 0.3;
        data[start + i] += Math.sin(2 * Math.PI * freq * t) * amplitude;
      }
    });

    // Add a shimmer
    const shimmer = this.generateNoise(0.3, "white");
    const shimmerData = shimmer.getChannelData(0);
    for (let i = 0; i < shimmerData.length && i < length; i++) {
      data[i] += shimmerData[i] * 0.1 * Math.exp(-i / ctx.sampleRate * 10);
    }

    return buffer;
  }

  private generateAchievement(): AudioBuffer {
    const ctx = this.audioContext!;
    // Fanfare-like sound
    const notes = [
      { freq: 523.25, time: 0, dur: 0.15 },
      { freq: 659.25, time: 0.05, dur: 0.15 },
      { freq: 783.99, time: 0.1, dur: 0.15 },
      { freq: 1046.5, time: 0.15, dur: 0.3 },
    ];

    const totalDuration = 0.5;
    const length = Math.ceil(ctx.sampleRate * totalDuration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    notes.forEach((note) => {
      const start = Math.floor(note.time * ctx.sampleRate);
      const noteLength = Math.floor(note.dur * ctx.sampleRate);

      for (let i = 0; i < noteLength && start + i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 4) * 0.25;
        data[start + i] += Math.sin(2 * Math.PI * note.freq * t) * amplitude;
      }
    });

    return buffer;
  }

  // Ambient Generators
  private generateOfficeHum(): AudioBuffer {
    const ctx = this.audioContext!;
    const duration = 10; // Loopable
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Low frequency hum with harmonics
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      let sample = 0;

      // Fundamental 60Hz (mains hum)
      sample += Math.sin(2 * Math.PI * 60 * t) * 0.1;
      // Harmonics
      sample += Math.sin(2 * Math.PI * 120 * t) * 0.05;
      sample += Math.sin(2 * Math.PI * 180 * t) * 0.025;
      // Fan noise
      sample += (Math.random() * 2 - 1) * 0.02;

      data[i] = sample * 0.3;
    }

    return buffer;
  }

  private generateServerRoom(): AudioBuffer {
    const ctx = this.audioContext!;
    const duration = 15;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      let sample = 0;

      // Multiple fan frequencies
      sample += Math.sin(2 * Math.PI * 80 * t) * 0.15;
      sample += Math.sin(2 * Math.PI * 160 * t) * 0.08;
      sample += Math.sin(2 * Math.PI * 240 * t) * 0.04;
      sample += Math.sin(2 * Math.PI * 320 * t) * 0.02;
      // Air movement
      sample += (Math.random() * 2 - 1) * 0.03 * Math.sin(t * 0.5);

      data[i] = sample * 0.4;
    }

    return buffer;
  }

  private generateCyberAmbient(): AudioBuffer {
    const ctx = this.audioContext!;
    const duration = 30;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      let sample = 0;

      // Subtle digital texture
      sample += Math.sin(2 * Math.PI * 100 * t) * 0.02;
      sample += Math.sin(2 * Math.PI * 233 * t) * 0.015;
      sample += Math.sin(2 * Math.PI * 466 * t) * 0.01;

      // Occasional "data blips"
      if (Math.random() < 0.0001) {
        sample += Math.sin(2 * Math.PI * (1000 + Math.random() * 2000) * t) * 0.1;
      }

      // Very subtle noise floor
      sample += (Math.random() * 2 - 1) * 0.005;

      data[i] = sample * 0.5;
    }

    return buffer;
  }

  // Music Stingers
  private generateMissionStart(): AudioBuffer {
    const ctx = this.audioContext!;
    // Dramatic opening chord
    const notes = [130.81, 164.81, 196, 261.63]; // C3, E3, G3, C4
    const duration = 1.5;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    notes.forEach((freq) => {
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 1.5) * 0.15;
        data[i] += Math.sin(2 * Math.PI * freq * t) * amplitude;
      }
    });

    // Add a low rumble
    const rumble = this.generateNoise(0.5, "brown");
    const rumbleData = rumble.getChannelData(0);
    for (let i = 0; i < rumbleData.length && i < length; i++) {
      data[i] += rumbleData[i] * 0.1 * Math.exp(-i / ctx.sampleRate * 4);
    }

    return buffer;
  }

  private generateMissionComplete(): AudioBuffer {
    const ctx = this.audioContext!;
    // Victory fanfare - major scale up
    const notes = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
    const noteDur = 0.08;
    const totalDur = notes.length * noteDur + 0.3;
    const length = Math.ceil(ctx.sampleRate * totalDur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    notes.forEach((freq, idx) => {
      const start = Math.floor(idx * noteDur * ctx.sampleRate);
      const noteLen = Math.floor(noteDur * ctx.sampleRate);

      for (let i = 0; i < noteLen && start + i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 6) * 0.2;
        data[start + i] += Math.sin(2 * Math.PI * freq * t) * amplitude;
      }
    });

    // Final chord
    const chordNotes = [523.25, 659.25, 783.99];
    chordNotes.forEach((freq) => {
      const start = Math.floor((notes.length * noteDur) * ctx.sampleRate);
      const chordLen = Math.floor(0.3 * ctx.sampleRate);
      for (let i = 0; i < chordLen && start + i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 3) * 0.15;
        data[start + i] += Math.sin(2 * Math.PI * freq * t) * amplitude;
      }
    });

    return buffer;
  }

  private generateMissionFail(): AudioBuffer {
    const ctx = this.audioContext!;
    // Sad descending minor chord
    const notes = [392, 349.23, 311.13, 293.66, 261.63]; // G4 down to C4 (minor feel)
    const noteDur = 0.15;
    const totalDur = notes.length * noteDur + 0.2;
    const length = Math.ceil(ctx.sampleRate * totalDur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    notes.forEach((freq, idx) => {
      const start = Math.floor(idx * noteDur * ctx.sampleRate);
      const noteLen = Math.floor(noteDur * ctx.sampleRate);

      for (let i = 0; i < noteLen && start + i < length; i++) {
        const t = i / ctx.sampleRate;
        const amplitude = Math.exp(-t * 4) * 0.2;
        data[start + i] += Math.sin(2 * Math.PI * freq * t) * amplitude;
      }
    });

    // Low drone
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const amplitude = Math.exp(-t * 0.8) * 0.08;
      data[i] += Math.sin(2 * Math.PI * 82.41 * t) * amplitude; // Low E2
    }

    return buffer;
  }

  private generateBossEncounter(): AudioBuffer {
    const ctx = this.audioContext!;
    // Intense, threatening sound
    const duration = 2;
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      let sample = 0;

      // Low ominous drone
      sample += Math.sin(2 * Math.PI * 55 * t) * 0.2;
      sample += Math.sin(2 * Math.PI * 110 * t) * 0.1;

      // Dissonant intervals
      sample += Math.sin(2 * Math.PI * 174.61 * t) * 0.1; // F3
      sample += Math.sin(2 * Math.PI * 207.65 * t) * 0.08; // G#3 (tritone-ish)

      // Rhythmic pulse
      const pulse = Math.sin(2 * Math.PI * 2 * t) > 0 ? 1 : 0;
      sample += pulse * Math.sin(2 * Math.PI * 80 * t) * 0.15;

      data[i] = sample * Math.exp(-t * 0.3);
    }

    return buffer;
  }

  // Public API
  async loadAsset(asset: SoundAsset): Promise<void> {
    this.assets.set(asset.id, asset);

    if (asset.url) {
      try {
        const response = await fetch(asset.url);
        const arrayBuffer = await response.arrayBuffer();
        const buffer = await this.audioContext!.decodeAudioData(arrayBuffer);
        this.buffers.set(asset.id, buffer);
      } catch (error) {
        console.warn(`Failed to load sound asset ${asset.id}:`, error);
        // Fall back to generator if available
        if (asset.generator) {
          this.buffers.set(asset.id, asset.generator());
        }
      }
    } else if (asset.generator) {
      this.buffers.set(asset.id, asset.generator());
    }
  }

  async loadAssets(assets: SoundAsset[]): Promise<void> {
    await Promise.all(assets.map((asset) => this.loadAsset(asset)));
  }

  play(
    id: string,
    options: {
      volume?: number;
      loop?: boolean;
      spatial?: boolean;
      position?: { x: number; y: number; z: number };
      category?: SoundCategory;
      onEnded?: () => void;
    } = {}
  ): string | null {
    if (!this.audioContext || this.suspended) return null;

    // Ensure audio context is resumed
    this.resume();

    // Clean up old sounds if at limit
    if (this.playingSounds.size >= this.config.maxConcurrentSounds) {
      const oldest = this.playingSounds.values().next().value;
      if (oldest) this.stop(oldest.id);
    }

    const asset = this.assets.get(id);
    const buffer = this.buffers.get(id) || (asset?.generator ? asset.generator() : null);

    if (!buffer) {
      console.warn(`Sound not found: ${id}`);
      return null;
    }

    const soundId = `${id}_${++this.soundIdCounter}`;
    const category = options.category || asset?.category || "effects";
    const categoryGain = this.categoryGains.get(category) || this.masterGain!;

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = options.loop ?? asset?.loop ?? false;

    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = (options.volume ?? asset?.volume ?? 1) * this.config.categoryVolumes[category];

    let pannerNode: PannerNode | undefined;
    if ((options.spatial ?? asset?.spatial ?? false) && this.config.enableSpatialAudio) {
      pannerNode = this.audioContext.createPanner();
      pannerNode.panningModel = "HRTF";
      pannerNode.distanceModel = "exponential";
      pannerNode.refDistance = 1;
      pannerNode.maxDistance = 50;
      pannerNode.rolloffFactor = 1;

      const pos = options.position || { x: 0, y: 0, z: 0 };
      pannerNode.positionX.setValueAtTime(pos.x, this.audioContext.currentTime);
      pannerNode.positionY.setValueAtTime(pos.y, this.audioContext.currentTime);
      pannerNode.positionZ.setValueAtTime(pos.z, this.audioContext.currentTime);

      source.connect(pannerNode);
      pannerNode.connect(gainNode);
    } else {
      source.connect(gainNode);
    }

    gainNode.connect(categoryGain);

    source.onended = () => {
      this.playingSounds.delete(soundId);
      options.onEnded?.();
    };

    source.start(0);

    const playingSound: PlayingSound = {
      id: soundId,
      source,
      gainNode,
      pannerNode,
      startTime: this.audioContext.currentTime,
      loop: source.loop,
    };

    this.playingSounds.set(soundId, playingSound);
    return soundId;
  }

  stop(soundId: string, fadeOut = 0.1): void {
    const sound = this.playingSounds.get(soundId);
    if (!sound) return;

    const { source, gainNode } = sound;
    const now = this.audioContext!.currentTime;

    if (fadeOut > 0) {
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + fadeOut);
      setTimeout(() => {
        try {
          source.stop();
        } catch {
          // Already stopped
        }
        this.playingSounds.delete(soundId);
      }, fadeOut * 1000);
    } else {
      try {
        source.stop();
      } catch {
        // Already stopped
      }
      this.playingSounds.delete(soundId);
    }
  }

  stopAll(category?: SoundCategory): void {
    this.playingSounds.forEach((sound, id) => {
      if (!category || sound.source.buffer === this.buffers.get(id.split("_")[0])) {
        this.stop(id, 0.1);
      }
    });
  }

  pause(soundId: string): void {
    const sound = this.playingSounds.get(soundId);
    if (sound && this.audioContext) {
      sound.source.stop();
      sound.source.playbackRate.setValueAtTime(0, this.audioContext.currentTime);
    }
  }

  resumePlayback(soundId: string): void {
    const sound = this.playingSounds.get(soundId);
    if (sound && this.audioContext) {
      sound.source.playbackRate.setValueAtTime(1, this.audioContext.currentTime);
    }
  }

  setVolume(soundId: string, volume: number): void {
    const sound = this.playingSounds.get(soundId);
    if (sound) {
      sound.gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    }
  }

  setMasterVolume(volume: number): void {
    this.config.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.config.masterVolume, this.audioContext!.currentTime);
    }
  }

  setCategoryVolume(category: SoundCategory, volume: number): void {
    this.config.categoryVolumes[category] = Math.max(0, Math.min(1, volume));
    const gain = this.categoryGains.get(category);
    if (gain) {
      gain.gain.setValueAtTime(this.config.categoryVolumes[category], this.audioContext!.currentTime);
    }
  }

  setListenerPosition(x: number, y: number, z: number): void {
    this.config.listenerPosition = { x, y, z };
    if (this.listener && this.audioContext) {
      this.listener.positionX.setValueAtTime(x, this.audioContext.currentTime);
      this.listener.positionY.setValueAtTime(y, this.audioContext.currentTime);
      this.listener.positionZ.setValueAtTime(z, this.audioContext.currentTime);
    }
  }

  setListenerOrientation(forwardX: number, forwardY: number, forwardZ: number, upX: number, upY: number, upZ: number): void {
    if (this.listener && this.audioContext) {
      this.listener.forwardX.setValueAtTime(forwardX, this.audioContext.currentTime);
      this.listener.forwardY.setValueAtTime(forwardY, this.audioContext.currentTime);
      this.listener.forwardZ.setValueAtTime(forwardZ, this.audioContext.currentTime);
      this.listener.upX.setValueAtTime(upX, this.audioContext.currentTime);
      this.listener.upY.setValueAtTime(upY, this.audioContext.currentTime);
      this.listener.upZ.setValueAtTime(upZ, this.audioContext.currentTime);
    }
  }

  isPlaying(soundId: string): boolean {
    return this.playingSounds.has(soundId);
  }

  getPlayingCount(): number {
    return this.playingSounds.size;
  }

  // Convenience methods for common game sounds
  playUIClick(): string | null {
    return this.play("click", { category: "ui", volume: 0.5 });
  }

  playUIHover(): string | null {
    return this.play("hover", { category: "ui", volume: 0.3 });
  }

  playUISuccess(): string | null {
    return this.play("success", { category: "ui", volume: 0.6 });
  }

  playUIError(): string | null {
    return this.play("error", { category: "ui", volume: 0.6 });
  }

  playUIWarning(): string | null {
    return this.play("warning", { category: "ui", volume: 0.5 });
  }

  playUINotification(): string | null {
    return this.play("notification", { category: "ui", volume: 0.5 });
  }

  playTrapTrigger(): string | null {
    return this.play("trap-trigger", { category: "effects", volume: 0.8 });
  }

  playTrapDodge(): string | null {
    return this.play("trap-dodge", { category: "effects", volume: 0.7 });
  }

  playAlarm(): string | null {
    return this.play("alarm", { category: "effects", volume: 0.6, loop: true });
  }

  stopAlarm(soundId: string): void {
    this.stop(soundId, 0.5);
  }

  playExplosion(): string | null {
    return this.play("explosion", { category: "effects", volume: 0.8 });
  }

  playScan(): string | null {
    return this.play("scan", { category: "effects", volume: 0.5 });
  }

  playDataTransfer(): string | null {
    return this.play("data-transfer", { category: "effects", volume: 0.4 });
  }

  playTerminalBell(): string | null {
    return this.play("terminal-bell", { category: "ui", volume: 0.4 });
  }

  playLevelUp(): string | null {
    return this.play("level-up", { category: "ui", volume: 0.7 });
  }

  playAchievement(): string | null {
    return this.play("achievement", { category: "ui", volume: 0.7 });
  }

  playMissionStart(): string | null {
    return this.play("mission-start", { category: "music", volume: 0.6 });
  }

  playMissionComplete(): string | null {
    return this.play("mission-complete", { category: "music", volume: 0.7 });
  }

  playMissionFail(): string | null {
    return this.play("mission-fail", { category: "music", volume: 0.6 });
  }

  playBossEncounter(): string | null {
    return this.play("boss-encounter", { category: "music", volume: 0.5 });
  }

  startAmbient(ambient: "office" | "server" | "cyber" = "cyber"): string | null {
    const map: Record<string, string> = {
      office: "office-hum",
      server: "server-room",
      cyber: "cyber-ambient",
    };
    return this.play(map[ambient], { category: "ambient", loop: true, volume: 0.3 });
  }

  stopAmbient(soundId: string): void {
    this.stop(soundId, 2); // Long fade for ambient
  }

  // Typing sound with variation
  playTyping(): string | null {
    return this.play("typing", { category: "ui", volume: 0.2 });
  }

  // Dispose
  dispose(): void {
    this.stopAll();
    this.audioContext?.close();
    this.audioContext = null;
    this.masterGain = null;
    this.categoryGains.clear();
    this.buffers.clear();
    this.assets.clear();
    this.playingSounds.clear();
  }

  // Expose config for debugging
  getConfig(): SoundEngineConfig {
    return { ...this.config };
  }
}

// Singleton instance
let soundEngineInstance: SoundEngine | null = null;

export function getSoundEngine(): SoundEngine {
  if (!soundEngineInstance) {
    soundEngineInstance = new SoundEngine();
  }
  return soundEngineInstance;
}

export function initSoundEngine(): SoundEngine {
  soundEngineInstance = new SoundEngine();
  return soundEngineInstance;
}

export type { SoundAsset, SoundCategory, SoundEngineConfig, PlayingSound };

// React hook for easy usage
export function useSound() {
  const engine = getSoundEngine();
  return engine;
}

// Kenney CC0 Audio Asset Definitions
// These are placeholder URLs - replace with actual Kenney asset URLs when available
export const KENNEY_AUDIO_ASSETS: SoundAsset[] = [
  // UI Sounds
  { id: "kenney-ui-click", category: "ui", url: "/audio/kenney/ui_click.ogg", volume: 0.5, loop: false },
  { id: "kenney-ui-hover", category: "ui", url: "/audio/kenney/ui_hover.ogg", volume: 0.3, loop: false },
  { id: "kenney-ui-confirm", category: "ui", url: "/audio/kenney/ui_confirm.ogg", volume: 0.6, loop: false },
  { id: "kenney-ui-cancel", category: "ui", url: "/audio/kenney/ui_cancel.ogg", volume: 0.5, loop: false },
  { id: "kenney-ui-error", category: "ui", url: "/audio/kenney/ui_error.ogg", volume: 0.6, loop: false },

  // Game Sounds
  { id: "kenney-explosion-small", category: "effects", url: "/audio/kenney/explosion_small.ogg", volume: 0.7, loop: false },
  { id: "kenney-explosion-large", category: "effects", url: "/audio/kenney/explosion_large.ogg", volume: 0.8, loop: false },
  { id: "kenney-laser", category: "effects", url: "/audio/kenney/laser.ogg", volume: 0.5, loop: false },
  { id: "kenney-powerup", category: "effects", url: "/audio/kenney/powerup.ogg", volume: 0.6, loop: false },
  { id: "kenney-coin", category: "effects", url: "/audio/kenney/coin.ogg", volume: 0.5, loop: false },
  { id: "kenney-hit", category: "effects", url: "/audio/kenney/hit.ogg", volume: 0.6, loop: false },
  { id: "kenney-jump", category: "effects", url: "/audio/kenney/jump.ogg", volume: 0.5, loop: false },
  { id: "kenney-footstep", category: "effects", url: "/audio/kenney/footstep.ogg", volume: 0.4, loop: false },

  // Ambient
  { id: "kenney-ambient-space", category: "ambient", url: "/audio/kenney/ambient_space.ogg", volume: 0.3, loop: true },
  { id: "kenney-ambient-dungeon", category: "ambient", url: "/audio/kenney/ambient_dungeon.ogg", volume: 0.3, loop: true },
  { id: "kenney-ambient-forest", category: "ambient", url: "/audio/kenney/ambient_forest.ogg", volume: 0.3, loop: true },

  // Music
  { id: "kenney-music-action", category: "music", url: "/audio/kenney/music_action.ogg", volume: 0.5, loop: true },
  { id: "kenney-music-ambient", category: "music", url: "/audio/kenney/music_ambient.ogg", volume: 0.4, loop: true },
  { id: "kenney-music-boss", category: "music", url: "/audio/kenney/music_boss.ogg", volume: 0.5, loop: true },
];

export default SoundEngine;