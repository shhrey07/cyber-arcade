// Particle System for Heist Map
// Provides visual effects for traps, data transfers, alarms, etc.

import type { Container } from "pixi.js";
import { Graphics } from "pixi.js";

export interface ParticleConfig {
  x: number;
  y: number;
  color: number;
  size: number;
  lifetime: number; // frames
  velocityX: number;
  velocityY: number;
  gravity?: number;
  fadeOut?: boolean;
  scaleStart?: number;
  scaleEnd?: number;
}

export interface EmitterConfig {
  x: number;
  y: number;
  particleCount: number;
  color: number;
  sizeRange: [number, number];
  lifetimeRange: [number, number];
  velocityRange: [[number, number], [number, number]];
  gravity?: number;
  emitRate?: number; // particles per frame
  duration?: number; // frames
  loop?: boolean;
}

class Particle {
  public graphics: Graphics;
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public life: number;
  public maxLife: number;
  public color: number;
  public size: number;
  public gravity: number;
  public fadeOut: boolean;
  public scaleStart: number;
  public scaleEnd: number;
  public alive = true;

  constructor(config: ParticleConfig) {
    this.x = config.x;
    this.y = config.y;
    this.vx = config.velocityX;
    this.vy = config.velocityY;
    this.life = config.lifetime;
    this.maxLife = config.lifetime;
    this.color = config.color;
    this.size = config.size;
    this.gravity = config.gravity || 0;
    this.fadeOut = config.fadeOut ?? true;
    this.scaleStart = config.scaleStart ?? 1;
    this.scaleEnd = config.scaleEnd ?? 0;

    this.graphics = new Graphics();
    this.draw();
  }

  private draw() {
    this.graphics.clear();
    const progress = 1 - this.life / this.maxLife;
    const currentSize = this.size * (this.scaleStart + (this.scaleEnd - this.scaleStart) * progress);
    const alpha = this.fadeOut ? 1 - progress : 1;

    this.graphics.circle(0, 0, currentSize).fill({ color: this.color, alpha });
  }

  update(deltaFrames: number = 1): boolean {
    this.x += this.vx * deltaFrames;
    this.y += this.vy * deltaFrames;
    this.vy += this.gravity * deltaFrames;
    this.life -= deltaFrames;

    if (this.life <= 0) {
      this.alive = false;
      return false;
    }

    this.draw();
    return true;
  }

  destroy() {
    this.graphics.destroy();
    this.alive = false;
  }
}

class ParticleEmitter {
  private particles: Particle[] = [];
  private config: EmitterConfig;
  private elapsed = 0;
  private emitAccumulator = 0;
  private finished = false;
  private container: Container;

  constructor(config: EmitterConfig, container: Container, _pixi: typeof import("pixi.js")) {
    this.config = config;
    this.container = container;
  }

  update(deltaFrames: number): boolean {
    if (this.finished && this.particles.length === 0) return false;

    this.elapsed += deltaFrames;

    // Emit new particles
    if (!this.finished) {
      this.emitAccumulator += this.config.emitRate || 1;
      const emitCount = Math.floor(this.emitAccumulator);
      this.emitAccumulator -= emitCount;

      for (let i = 0; i < emitCount; i++) {
        this.emitParticle();
      }

      // Check if emitter duration is over
      if (this.config.duration && this.elapsed >= this.config.duration) {
        if (!this.config.loop) {
          this.finished = true;
        } else {
          this.elapsed = 0;
        }
      }
    }

    // Update existing particles
    this.particles = this.particles.filter((particle) => {
      const alive = particle.update(deltaFrames);
      if (!alive) {
        particle.destroy();
      }
      return alive;
    });

    return this.particles.length > 0 || !this.finished;
  }

  private emitParticle() {
    const angle = Math.random() * Math.PI * 2;
    const speed = this.config.velocityRange[0][0] + Math.random() * (this.config.velocityRange[0][1] - this.config.velocityRange[0][0]);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    const size = this.config.sizeRange[0] + Math.random() * (this.config.sizeRange[1] - this.config.sizeRange[0]);
    const lifetime = this.config.lifetimeRange[0] + Math.random() * (this.config.lifetimeRange[1] - this.config.lifetimeRange[0]);

    const particle = new Particle({
      x: this.config.x + (Math.random() - 0.5) * 10,
      y: this.config.y + (Math.random() - 0.5) * 10,
      color: this.config.color,
      size,
      lifetime,
      velocityX: vx,
      velocityY: vy,
      gravity: this.config.gravity,
      fadeOut: true,
      scaleStart: 1,
      scaleEnd: 0,
    });

    this.container.addChild(particle.graphics);
    particle.graphics.position.set(particle.x, particle.y);
    this.particles.push(particle);
  }

  setPosition(x: number, y: number) {
    this.config.x = x;
    this.config.y = y;
  }

  destroy() {
    this.particles.forEach((p) => p.destroy());
    this.particles = [];
    this.finished = true;
  }
}

export { ParticleEmitter };

export class ParticleSystem {
  private emitters: ParticleEmitter[] = [];
  private container: Container;
  private pixi: typeof import("pixi.js") | null = null;

  constructor(container: Container) {
    this.container = container;
  }

  setPixi(pixi: typeof import("pixi.js")) {
    this.pixi = pixi;
  }

  addEmitter(config: EmitterConfig): ParticleEmitter {
    if (!this.pixi) throw new Error("Pixi not initialized");
    const emitter = new ParticleEmitter(config, this.container, this.pixi);
    this.emitters.push(emitter);
    return emitter;
  }

  update(deltaFrames: number) {
    this.emitters = this.emitters.filter((emitter) => emitter.update(deltaFrames));
  }

  // Predefined effect creators
  createTrapTriggerEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 20,
      color: 0xc94d38,
      sizeRange: [2, 6],
      lifetimeRange: [30, 60],
      velocityRange: [[50, 150], [50, 150]],
      gravity: 50,
      emitRate: 4,
      duration: 10,
    });
  }

  createTrapDodgeEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 15,
      color: 0x2d8a3e,
      sizeRange: [3, 8],
      lifetimeRange: [40, 80],
      velocityRange: [[30, 100], [30, 100]],
      gravity: -20,
      emitRate: 3,
      duration: 8,
    });
  }

  createAlarmEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 30,
      color: 0xe8755e,
      sizeRange: [2, 5],
      lifetimeRange: [20, 40],
      velocityRange: [[20, 80], [20, 80]],
      gravity: 0,
      emitRate: 6,
      duration: 120,
      loop: true,
    });
  }

  createDataTransferEffect(x: number, y: number, targetX: number, targetY: number) {
    // Angle calculated for future use (e.g., directed particles)
    Math.atan2(targetY - y, targetX - x);
    return this.addEmitter({
      x,
      y,
      particleCount: 25,
      color: 0x3a7bd5,
      sizeRange: [1, 3],
      lifetimeRange: [20, 40],
      velocityRange: [[80, 120], [80, 120]],
      gravity: 0,
      emitRate: 5,
      duration: 15,
    });
  }

  createScanEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 12,
      color: 0xd4a843,
      sizeRange: [2, 4],
      lifetimeRange: [30, 50],
      velocityRange: [[40, 100], [40, 100]],
      gravity: 0,
      emitRate: 3,
      duration: 8,
    });
  }

  createExplosionEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 40,
      color: 0xff6b35,
      sizeRange: [3, 10],
      lifetimeRange: [30, 80],
      velocityRange: [[100, 200], [100, 200]],
      gravity: 100,
      emitRate: 8,
      duration: 8,
    });
  }

  createLevelUpEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 30,
      color: 0xffd700,
      sizeRange: [3, 8],
      lifetimeRange: [50, 100],
      velocityRange: [[20, 80], [20, 80]],
      gravity: -50,
      emitRate: 5,
      duration: 15,
    });
  }

  createAchievementEffect(x: number, y: number) {
    return this.addEmitter({
      x,
      y,
      particleCount: 25,
      color: 0xff69b4,
      sizeRange: [2, 6],
      lifetimeRange: [40, 80],
      velocityRange: [[30, 100], [30, 100]],
      gravity: -30,
      emitRate: 4,
      duration: 12,
    });
  }

  destroy() {
    this.emitters.forEach((e) => e.destroy());
    this.emitters = [];
  }
}

// Screen shake effect
export class ScreenShake {
  intensity = 0;
  duration = 0;
  private elapsed = 0;
  private offsetX = 0;
  private offsetY = 0;

  reset() {
    this.intensity = 0;
    this.duration = 0;
    this.elapsed = 0;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  shake(intensity: number, durationFrames: number) {
    this.intensity = Math.max(this.intensity, intensity);
    this.duration = Math.max(this.duration, durationFrames);
    this.elapsed = 0;
  }

  update(deltaFrames: number): { x: number; y: number } {
    if (this.duration <= 0) {
      this.offsetX = 0;
      this.offsetY = 0;
      return { x: 0, y: 0 };
    }

    this.elapsed += deltaFrames;
    const progress = this.elapsed / this.duration;
    const currentIntensity = this.intensity * (1 - progress) * (1 - progress);

    this.offsetX = (Math.random() - 0.5) * 2 * currentIntensity;
    this.offsetY = (Math.random() - 0.5) * 2 * currentIntensity;

    if (this.elapsed >= this.duration) {
      this.intensity = 0;
      this.duration = 0;
      this.offsetX = 0;
      this.offsetY = 0;
    }

    return { x: this.offsetX, y: this.offsetY };
  }

  getOffset(): { x: number; y: number } {
    return { x: this.offsetX, y: this.offsetY };
  }

  isActive(): boolean {
    return this.duration > 0 && this.elapsed < this.duration;
  }
}

// Floating text damage numbers, etc.
export class FloatingText {
  public x: number;
  public y: number;
  public text: string;
  public color: number;
  public size: number;
  public life: number;
  public maxLife: number;
  public velocityY: number;
  public graphics: import("pixi.js").Text;
  public alive = true;

  constructor(
    pixi: typeof import("pixi.js"),
    x: number,
    y: number,
    text: string,
    color: number = 0xffffff,
    size: number = 16,
    lifetime: number = 60,
    velocityY: number = -1
  ) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.life = lifetime;
    this.maxLife = lifetime;
    this.velocityY = velocityY;

    this.graphics = new pixi.Text({
      text,
      style: {
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: size,
        fill: color,
        fontWeight: "bold",
        stroke: { color: 0x000000, width: 2 },
      },
    });
    this.graphics.anchor.set(0.5);
    this.graphics.position.set(x, y);
  }

  update(deltaFrames: number = 1): boolean {
    this.y += this.velocityY * deltaFrames;
    this.life -= deltaFrames;

    if (this.life <= 0) {
      this.alive = false;
      return false;
    }

    const progress = 1 - this.life / this.maxLife;
    this.graphics.alpha = 1 - progress;
    this.graphics.scale.set(1 + progress * 0.5);
    this.graphics.position.set(this.x, this.y);

    return true;
  }

  destroy() {
    this.graphics.destroy();
    this.alive = false;
  }
}

export class FloatingTextManager {
  private texts: FloatingText[] = [];
  private container: Container;
  private pixi: typeof import("pixi.js") | null = null;

  constructor(container: Container) {
    this.container = container;
  }

  setPixi(pixi: typeof import("pixi.js")) {
    this.pixi = pixi;
  }

  addText(
    x: number,
    y: number,
    text: string,
    color: number = 0xffffff,
    size: number = 14,
    lifetime: number = 60,
    velocityY: number = -1.5
  ) {
    if (!this.pixi) return;
    const floatingText = new FloatingText(this.pixi, x, y, text, color, size, lifetime, velocityY);
    this.container.addChild(floatingText.graphics);
    this.texts.push(floatingText);
  }

  update(deltaFrames: number) {
    this.texts = this.texts.filter((text) => {
      const alive = text.update(deltaFrames);
      if (!alive) {
        text.destroy();
      }
      return alive;
    });
  }

  destroy() {
    this.texts.forEach((t) => t.destroy());
    this.texts = [];
  }
}