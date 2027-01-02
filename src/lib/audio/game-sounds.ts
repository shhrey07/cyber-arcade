// Game sound effects for Cyber Arcade
// Pure Web Audio API - no external dependencies

export class GameSoundManager {
  private audioContext: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return this.audioContext;
  }

  playCorrect() {
    if (this.muted) return;
    this.playTone(800, 150, 0.3); // Higher pitch, shorter
  }

  playWrong() {
    if (this.muted) return;
    this.playTone(300, 300, 0.2); // Lower pitch, longer
  }

  playClick() {
    if (this.muted) return;
    this.playTone(600, 50, 0.15); // Medium pitch, short click
  }

  playVictory() {
    if (this.muted) return;
    // Victory: three ascending tones
    this.playTone(523, 150, 0.2); // C5
    setTimeout(() => this.playTone(659, 150, 0.2), 160); // E5
    setTimeout(() => this.playTone(784, 300, 0.25), 320); // G5
  }

  playDefeat() {
    if (this.muted) return;
    // Defeat: descending tone
    this.playTone(400, 500, 0.2);
  }

  private playTone(frequency: number, duration: number, volume: number) {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration / 1000);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration / 1000);
    } catch {
      // Audio context unavailable - silently fail
    }
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}

export const gameSounds = new GameSoundManager();
