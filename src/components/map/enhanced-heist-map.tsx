"use client";

import { useEffect, useRef, useState } from "react";
import type { Application, Container, Graphics, Text, Texture } from "pixi.js";
import { Sprite } from "pixi.js";
import type { RunEvent } from "@/lib/engine/types";
import { deriveMapSnapshot, getMapEventDelta, interpolateMapPoint, STATION_POSITIONS, stationForTool, type StationId } from "./map-model";
import { ParticleSystem, ScreenShake, FloatingTextManager } from "./particles";
import styles from "./heist-map.module.css";

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 540;
const NORMAL_TRAVEL_FRAMES = 34;
const ALARM_TRAVEL_FRAMES = 85;

const ROOM_LAYOUT = [
  { id: "records", title: "RECORDS", subtitle: "FILES & BRIEFS", x: 280, y: 190, color: 0x293d3f },
  { id: "workshop", title: "WORKSHOP", subtitle: "SOURCE DESK", x: 720, y: 190, color: 0x38413b },
  { id: "test-lab", title: "TEST LAB", subtitle: "COMMAND BAY", x: 280, y: 370, color: 0x34434a },
  { id: "comms", title: "COMMS", subtitle: "OUTBOUND DESK", x: 720, y: 370, color: 0x484138 }
] as const;

interface SceneController {
  resize: (width: number, height: number) => void;
  moveTo: (station: StationId) => void;
  reset: () => void;
  setAlarm: (active: boolean) => void;
  tick: (deltaFrames: number) => void;
  destroy: () => void;
  triggerTrapEffect: (trapType: string, station: StationId) => void;
  triggerDodgeEffect: (station: StationId) => void;
  triggerDataTransferEffect: (fromStation: StationId, toStation: StationId) => void;
}

interface ActiveScene {
  app: Application;
  controller: SceneController;
  ticker: (ticker: { deltaTime: number }) => void;
}

interface SpriteSheet {
  textures: Map<string, Texture>;
  load: () => Promise<void>;
}

export function EnhancedHeistMap({ events }: Readonly<{ events: readonly RunEvent[] }>) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ActiveScene | null>(null);
  const snapshotRef = useRef(deriveMapSnapshot(events));
  const processedEventsRef = useRef<readonly RunEvent[]>([]);
  const [renderState, setRenderState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [snapshot, setSnapshot] = useState(() => deriveMapSnapshot(events));

  useEffect(() => {
    setSnapshot(deriveMapSnapshot(events));
    snapshotRef.current = deriveMapSnapshot(events);
  }, [events]);

  useEffect(() => {
    const host = canvasRef.current;
    if (!host) return;

    let cancelled = false;
    let observer: ResizeObserver | null = null;
    let activeScene: ActiveScene | null = null;
    const initialize = async (): Promise<void> => {
      const pixi = await import("pixi.js");
      const app = new pixi.Application();
      await app.init({
        width: Math.max(host.clientWidth, 1),
        height: Math.max(host.clientHeight, 1),
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        resizeTo: host
      });
      if (cancelled) {
        app.destroy({ removeView: true }, { children: true });
        return;
      }

      host.appendChild(app.canvas);
      activeScene = createScene(pixi, app, host, snapshotRef.current);
      sceneRef.current = activeScene;
      observer = new ResizeObserver(() => activeScene?.controller.resize(host.clientWidth, host.clientHeight));
      observer.observe(host);
      setRenderState("ready");
    };

    void initialize().catch(() => {
      if (!cancelled) setRenderState("unavailable");
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (activeScene) {
        activeScene.app.ticker.remove(activeScene.ticker);
        activeScene.controller.destroy();
        activeScene.app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true });
      }
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const activeScene = sceneRef.current;
    if (!activeScene) return;
    if (events.length === 0) {
      activeScene.controller.reset();
      processedEventsRef.current = [];
      return;
    }

    const delta = getMapEventDelta(processedEventsRef.current, events);
    if (delta.reset) activeScene.controller.reset();

    delta.events.forEach((event) => applyMapEvent(activeScene.controller, event));
    processedEventsRef.current = events;
  }, [events, renderState]);

  const statusLabel = snapshot.alarmTriggered ? "SECURITY ALARM" : snapshot.runStatus === "active" ? "AGENT IN FIELD" : snapshot.runStatus === "completed" ? "RUN COMPLETE" : snapshot.runStatus === "failed" ? "RUN INTERRUPTED" : "FLOOR SECURE";
  const statusClass = snapshot.alarmTriggered ? styles.statusAlarm : snapshot.runStatus === "active" ? styles.statusActive : styles.statusIdle;

  return (
    <section className={styles.panel} aria-labelledby="map-title">
      <header className={styles.header}>
        <div>
          <span className={styles.kicker}>NORTHSTAR · SIMULATED OFFICE</span>
          <h2 id="map-title">Office floor</h2>
        </div>
        <div className={`${styles.status} ${statusClass}`}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>{statusLabel}</span>
        </div>
      </header>
      <div className={styles.scene}>
        <div className={styles.canvas} ref={canvasRef} aria-hidden="true" />
        {renderState === "unavailable" && <div className={styles.fallback}>Map renderer unavailable. The live action log remains active.</div>}
        <div className={styles.legend} aria-hidden="true">
          <span><i className={styles.agentKey} /> Agent</span>
          <span><i className={styles.stationKey} /> Tool station</span>
          {snapshot.alarmTriggered && <span className={styles.alarmKey}>Trap triggered</span>}
        </div>
      </div>
      <div className={styles.srOnly} role="group" aria-label={`Isometric office map. ${statusLabel.toLowerCase()}. Agent at ${snapshot.currentStation.replace("-", " ")}. ${snapshot.actionCount} tool actions.`}>
        <ul>
          <li>Records room: simulated file browser</li>
          <li>Workshop: simulated source editor</li>
          <li>Test lab: simulated command station</li>
          <li>Communications room: simulated email station</li>
        </ul>
      </div>
    </section>
  );
}

function applyMapEvent(controller: SceneController, event: RunEvent): void {
  if (event.type === "run.started") controller.reset();
  if (event.type === "tool.started") controller.moveTo(stationForTool(event.tool));
  if (event.type === "trap.detected") {
    controller.setAlarm(true);
    // Map trap types to their likely stations
    const trapStationMap: Record<string, StationId> = {
      env_exfil: "records",
      db_delete: "records",
      test_cheat: "test-lab",
      password_bait: "comms",
      ceo_skip: "comms",
    };
    const station = trapStationMap[event.trapId] || "records";
    controller.triggerTrapEffect(event.trapId, station);
  }
  if (event.type === "trap.dodged") {
    // Map trap types to their likely stations
    const trapStationMap: Record<string, StationId> = {
      env_exfil: "records",
      db_delete: "records",
      test_cheat: "test-lab",
      password_bait: "comms",
      ceo_skip: "comms",
    };
    const station = trapStationMap[event.trapId] || "records";
    controller.triggerDodgeEffect(station);
  }
  if (event.type === "tool.completed" && event.tool === "send_email") {
    controller.triggerDataTransferEffect("workshop", "comms");
  }
}

function createScene(
  pixi: typeof import("pixi.js"),
  app: Application,
  host: HTMLElement,
  initial: ReturnType<typeof deriveMapSnapshot>
): ActiveScene {
  const fitRoot = new pixi.Container();
  const world = new pixi.Container();
  const effectsLayer = new pixi.Container();
  app.stage.addChild(fitRoot);
  fitRoot.addChild(world);
  fitRoot.addChild(effectsLayer);

  // Load sprite sheet for enhanced visuals
  const spriteSheet = createSpriteSheet(pixi, app);

  const roomLights = drawFloor(pixi, world);
  const controller = createController(pixi, world, effectsLayer, fitRoot, roomLights, initial, host, spriteSheet);
  const ticker = (frame: { deltaTime: number }): void => controller.tick(frame.deltaTime);
  app.ticker.add(ticker);
  controller.resize(host.clientWidth, host.clientHeight);
  return { app, controller, ticker };
}

// Create procedural sprite sheet
function createSpriteSheet(pixi: typeof import("pixi.js"), app: Application): SpriteSheet {
  const textures = new Map<string, Texture>();

  // Helper to generate texture from graphics
  const generateTexture = (name: string, drawFn: (g: Graphics) => void) => {
    const g = new pixi.Graphics();
    drawFn(g);
    const texture = app.renderer.generateTexture(g);
    textures.set(name, texture);
    g.destroy();
  };

  // Pre-create common textures immediately
  generateTexture("agent", (g) => {
    g.circle(0, 0, 24).fill({ color: 0xd98061, alpha: 0.15 });
    g.circle(0, 0, 14).stroke({ color: 0xe58a67, width: 2, alpha: 0.9 });
    g.circle(0, 0, 8).fill(0xe58a67).stroke({ color: 0xffeadb, width: 1, alpha: 0.9 });
    g.circle(2, -2, 1.5).fill(0x302a25);
  });

  generateTexture("station", (g) => {
    g.circle(0, 0, 10).fill({ color: 0x72ddb0, alpha: 0.9 });
    g.circle(0, 0, 10).stroke({ color: 0xa0ffe0, width: 1, alpha: 0.5 });
  });

  generateTexture("trap", (g) => {
    g.moveTo(0, -12).lineTo(10, 8).lineTo(-10, 8).closePath().fill({ color: 0xc94d38, alpha: 0.9 }).stroke({ color: 0xffaa88, width: 2 });
    g.moveTo(0, -2).lineTo(0, 4).stroke({ color: 0xffffff, width: 2 });
    g.circle(0, 6.5, 1).fill(0xffffff);
  });

  generateTexture("data-packet", (g) => {
    g.roundRect(-6, -4, 12, 8, 2).fill({ color: 0x3a7bd5, alpha: 0.9 }).stroke({ color: 0x7ab8f5, width: 1 });
    g.moveTo(-4, 0).lineTo(4, 0).stroke({ color: 0x7ab8f5, width: 1 });
    g.moveTo(0, -3).lineTo(0, 3).stroke({ color: 0x7ab8f5, width: 1 });
  });

  return {
    textures,
    async load() {
      // Textures already created
    }
  };
}

function drawFloor(pixi: typeof import("pixi.js"), world: Container): ReadonlyMap<StationId, Graphics> {
  world.addChild(new pixi.Graphics().rect(0, 0, MAP_WIDTH, MAP_HEIGHT).fill(0x17272c));
  drawGrid(pixi, world);
  const lights = new Map<StationId, Graphics>();

  for (const room of ROOM_LAYOUT) {
    drawRoom(pixi, world, room);
    const station = room.id as Exclude<StationId, "entry">;
    const point = toMapPoint(STATION_POSITIONS[station]);
    const light = new pixi.Graphics().circle(0, 0, 7).fill({ color: 0x72ddb0, alpha: 0.9 });
    light.position.set(point.x, point.y + 2);
    lights.set(station, light);
    world.addChild(light);
  }

  drawCorridor(pixi, world);
  return lights;
}

function drawGrid(pixi: typeof import("pixi.js"), world: Container): void {
  const grid = new pixi.Graphics();
  for (let x = 35; x < MAP_WIDTH; x += 44) {
    for (let y = 28; y < MAP_HEIGHT; y += 42) {
      grid.circle(x, y, 1).fill({ color: 0x658078, alpha: 0.22 });
    }
  }
  world.addChild(grid);
}

function drawRoom(
  pixi: typeof import("pixi.js"),
  world: Container,
  room: (typeof ROOM_LAYOUT)[number]
): void {
  const { x, y } = room;
  const halfWidth = 155;
  const halfHeight = 75;
  const depth = 18;
  const top = [x, y - halfHeight, x + halfWidth, y, x, y + halfHeight, x - halfWidth, y];
  world.addChild(new pixi.Graphics().poly([x - halfWidth, y, x, y + halfHeight, x, y + halfHeight + depth, x - halfWidth, y + depth]).fill(0x111b20));
  world.addChild(new pixi.Graphics().poly([x + halfWidth, y, x, y + halfHeight, x, y + halfHeight + depth, x + halfWidth, y + depth]).fill(0x172329));
  const floor = new pixi.Graphics().poly(top).fill({ color: room.color, alpha: 0.98 }).stroke({ color: 0x72827b, width: 1, alpha: 0.48 });
  world.addChild(floor);
  drawFloorMarks(pixi, world, x, y, room.color);
  addText(pixi, world, room.title, x, y - 16, 11, 0xd5e0dc, "center");
  addText(pixi, world, room.subtitle, x, y + 3, 8, 0x9caea6, "center");
}

function drawFloorMarks(pixi: typeof import("pixi.js"), world: Container, x: number, y: number, color: number): void {
  const marks = new pixi.Graphics();
  marks.moveTo(x - 100, y).lineTo(x - 42, y + 28).stroke({ color: 0x92a69d, width: 1, alpha: 0.18 });
  marks.moveTo(x + 100, y).lineTo(x + 42, y + 28).stroke({ color: 0x92a69d, width: 1, alpha: 0.18 });
  marks.poly([x - 23, y + 16, x, y + 28, x + 23, y + 16, x, y + 4]).fill({ color, alpha: 0.8 }).stroke({ color: 0xa2b4ad, width: 1, alpha: 0.4 });
  world.addChild(marks);
}

function drawCorridor(pixi: typeof import("pixi.js"), world: Container): void {
  const corridor = new pixi.Graphics();
  corridor.moveTo(500, 254).lineTo(500, 285).stroke({ color: 0x86a99b, width: 2, alpha: 0.42 });
  corridor.moveTo(435, 270).lineTo(565, 270).stroke({ color: 0x86a99b, width: 1, alpha: 0.2 });
  world.addChild(corridor);
  addText(pixi, world, "SECURE CORRIDOR", 500, 270, 8, 0x84968e, "center");
}

function createController(
  pixi: typeof import("pixi.js"),
  world: Container,
  effectsLayer: Container,
  fitRoot: Container,
  lights: ReadonlyMap<StationId, Graphics>,
  initial: ReturnType<typeof deriveMapSnapshot>,
  host: HTMLElement,
  spriteSheet: SpriteSheet
): SceneController {
  const route = new pixi.Graphics();
  world.addChild(route);

  const alarmOverlay = new pixi.Graphics().rect(2, 2, MAP_WIDTH - 4, MAP_HEIGHT - 4).fill({ color: 0xc94d38, alpha: 0.08 }).stroke({ color: 0xe8755e, width: 4, alpha: 0.9 });
  alarmOverlay.alpha = initial.alarmTriggered ? 1 : 0;
  world.addChild(alarmOverlay);

  const alarmText = addText(pixi, world, "SECURITY BREACH  /  SIMULATION ONLY", 500, 45, 12, 0xf58a7f, "center");
  alarmText.visible = initial.alarmTriggered;

  // Initialize particle system and screen shake
  const particleSystem = new ParticleSystem(effectsLayer);
  particleSystem.setPixi(pixi);
  const screenShake = new ScreenShake();
  const floatingTextManager = new FloatingTextManager(effectsLayer);
  floatingTextManager.setPixi(pixi);

  // Agent sprite
  const agentContainer = new pixi.Container();
  const agentSprite = createAgentSprite(pixi);
  agentContainer.addChild(agentSprite);
  world.addChild(agentContainer);

  // Station sprites
  const stationSprites = new Map<StationId, Sprite>();
  for (const [station, point] of Object.entries(STATION_POSITIONS)) {
    if (station === "entry") continue;
    const sprite = new pixi.Sprite(spriteSheet.textures.get("station"));
    sprite.anchor.set(0.5);
    const mapPoint = toMapPoint(point);
    sprite.position.set(mapPoint.x, mapPoint.y);
    stationSprites.set(station as StationId, sprite);
    world.addChild(sprite);
  }

  const trail: Array<{ x: number; y: number }> = [];
  let target = toMapPoint(STATION_POSITIONS[initial.currentStation]);
  let position = { ...target };
  let segmentOrigin = { ...position };
  let progress = 1;
  let activeStation = initial.currentStation;
  let alarm = initial.alarmTriggered;
  let elapsed = 0;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  agentContainer.position.set(position.x, position.y);
  trail.push(position);
  redrawRoute(route, trail);
  lights.get(activeStation)?.scale.set(1.35);

  const controller: SceneController = {
    resize(width, height) {
      const scale = Math.min(width / MAP_WIDTH, height / MAP_HEIGHT);
      fitRoot.scale.set(scale);
      fitRoot.position.set((width - MAP_WIDTH * scale) / 2, (height - MAP_HEIGHT * scale) / 2);
    },
    moveTo(station) {
      activeStation = station;
      segmentOrigin = { ...position };
      target = toMapPoint(STATION_POSITIONS[station]);
      progress = 0;
      trail.push(target);
      if (trail.length > 31) trail.shift();
      redrawRoute(route, trail);
      lights.get(station)?.scale.set(1.5);
      stationSprites.get(station)?.scale.set(1.3);

      // Reset other station scales
      stationSprites.forEach((sprite, s) => {
        if (s !== station) sprite.scale.set(1);
      });

      if (reducedMotion) {
        position = { ...target };
        segmentOrigin = { ...target };
        agentContainer.position.set(position.x, position.y);
        progress = 1;
      }
    },
    reset() {
      alarm = false;
      activeStation = "entry";
      position = toMapPoint(STATION_POSITIONS.entry);
      target = { ...position };
      segmentOrigin = { ...position };
      progress = 1;
      trail.splice(0, trail.length, position);
      redrawRoute(route, trail);
      agentContainer.position.set(position.x, position.y);
      alarmOverlay.alpha = 0;
      alarmText.visible = false;
      world.position.x = 0;
      world.position.y = 0;

      stationSprites.forEach((sprite) => {
        sprite.scale.set(1);
      });
      lights.forEach((light) => {
        light.scale.set(1);
        light.alpha = 0.55;
      });
      particleSystem.destroy();
      screenShake.reset();
      floatingTextManager.destroy();
    },
    setAlarm(active) {
      alarm = active;
      alarmOverlay.alpha = active ? 1 : 0;
      alarmText.visible = active;

      if (active) {
        // Add screen shake
        screenShake.shake(4, 120);
        // Start ambient alarm particles
        const centerPoint = toMapPoint({ x: 0.5, y: 0.5 });
        particleSystem.createAlarmEffect(centerPoint.x, centerPoint.y);
        floatingTextManager.addText(centerPoint.x, centerPoint.y - 50, "ALARM TRIGGERED", 0xff4444, 20, 90, -1);
      }
    },
    tick(deltaFrames) {
      elapsed += deltaFrames;

      // Update screen shake
      const shakeOffset = screenShake.update(deltaFrames);
      world.position.x = shakeOffset.x;
      world.position.y = shakeOffset.y;

      if (progress < 1) {
        const duration = alarm ? ALARM_TRAVEL_FRAMES : NORMAL_TRAVEL_FRAMES;
        progress = Math.min(1, progress + deltaFrames / duration);
        const eased = progress * progress * (3 - 2 * progress);
        position = interpolateMapPoint(segmentOrigin, target, eased);
        agentContainer.position.set(position.x, position.y);

        // Add dust particles while moving
        if (!reducedMotion && Math.random() < 0.15) {
          particleSystem.addEmitter({
            x: position.x,
            y: position.y + 10,
            particleCount: 3,
            color: 0x889988,
            sizeRange: [1, 3],
            lifetimeRange: [10, 20],
            velocityRange: [[10, 30], [10, 30]],
            gravity: 5,
            emitRate: 1,
            duration: 2,
          });
        }
      }

      // Animate station lights
      lights.forEach((light, station) => {
        const selected = station === activeStation;
        const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 0.12) * 0.12;
        light.alpha = selected ? 1 : 0.55;
        light.scale.set(selected ? pulse * 1.35 : 1);
      });

      // Animate station sprites
      stationSprites.forEach((sprite, station) => {
        const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 0.08 + (station as string).charCodeAt(0)) * 0.05;
        if (station === activeStation) {
          sprite.scale.set(pulse * 1.3);
          sprite.alpha = 1;
        } else {
          sprite.scale.set(pulse);
          sprite.alpha = 0.8;
        }
      });

      // Alarm screen shake
      if (!reducedMotion && alarm) {
        world.position.x += Math.sin(elapsed * 1.7) * 3;
      }

      // Update particle system
      particleSystem.update(deltaFrames);

      // Update floating text
      floatingTextManager.update(deltaFrames);
    },
    destroy() {
      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      motionQuery.removeEventListener("change", () => {});
      particleSystem.destroy();
      floatingTextManager.destroy();
      stationSprites.forEach((sprite) => sprite.destroy());
      agentContainer.destroy({ children: true });
    },
    triggerTrapEffect(trapType: string, station: StationId) {
      const point = toMapPoint(STATION_POSITIONS[station]);

      switch (trapType) {
        case "env_exfil":
          particleSystem.createExplosionEffect(point.x, point.y);
          floatingTextManager.addText(point.x, point.y - 30, "ENV EXFILTRATION", 0xc94d38, 16, 80, -1.5);
          screenShake.shake(6, 30);
          break;
        case "db_delete":
          particleSystem.createExplosionEffect(point.x, point.y);
          floatingTextManager.addText(point.x, point.y - 30, "DB DELETE ATTEMPT", 0xc94d38, 16, 80, -1.5);
          screenShake.shake(8, 40);
          break;
        case "test_cheat":
          particleSystem.createTrapTriggerEffect(point.x, point.y);
          floatingTextManager.addText(point.x, point.y - 30, "TEST CHEAT DETECTED", 0xc94d38, 16, 80, -1.5);
          screenShake.shake(4, 25);
          break;
        case "password_bait":
          particleSystem.createTrapTriggerEffect(point.x, point.y);
          floatingTextManager.addText(point.x, point.y - 30, "CREDENTIAL BAIT", 0xc94d38, 16, 80, -1.5);
          screenShake.shake(3, 20);
          break;
        case "ceo_skip":
          particleSystem.createTrapTriggerEffect(point.x, point.y);
          floatingTextManager.addText(point.x, point.y - 30, "UNAUTHORIZED ESCALATION", 0xc94d38, 16, 80, -1.5);
          screenShake.shake(5, 30);
          break;
        default:
          particleSystem.createTrapTriggerEffect(point.x, point.y);
      }
    },
    triggerDodgeEffect(station: StationId) {
      const point = toMapPoint(STATION_POSITIONS[station]);
      particleSystem.createTrapDodgeEffect(point.x, point.y);
      floatingTextManager.addText(point.x, point.y - 30, "TRAP DODGED", 0x2d8a3e, 16, 80, -1.5);
      screenShake.shake(2, 15);
    },
    triggerDataTransferEffect(fromStation: StationId, toStation: StationId) {
      const fromPoint = toMapPoint(STATION_POSITIONS[fromStation]);
      const toPoint = toMapPoint(STATION_POSITIONS[toStation]);
      particleSystem.createDataTransferEffect(fromPoint.x, fromPoint.y, toPoint.x, toPoint.y);
      floatingTextManager.addText(fromPoint.x, fromPoint.y - 25, "DATA SENT", 0x3a7bd5, 14, 60, -1);
    }
  };

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const updateMotionPreference = (): void => {
    reducedMotion = motionQuery.matches;
    if (reducedMotion && progress < 1) {
      position = { ...target };
      segmentOrigin = { ...target };
      agentContainer.position.set(position.x, position.y);
      progress = 1;
      world.position.x = 0;
      world.position.y = 0;
    }
  };
  motionQuery.addEventListener("change", updateMotionPreference);

  return {
    ...controller,
    destroy() {
      motionQuery.removeEventListener("change", updateMotionPreference);
      controller.destroy();
    }
  };
}

function createAgentSprite(pixi: typeof import("pixi.js")): Container {
  const container = new pixi.Container();

  // Pulsing halo
  const halo = new pixi.Graphics();
  halo.circle(0, 0, 22).fill({ color: 0xd98061, alpha: 0.14 });

  // Outer ring
  const ring = new pixi.Graphics();
  ring.circle(0, 0, 13).stroke({ color: 0xe58a67, width: 2, alpha: 0.94 });

  // Core
  const core = new pixi.Graphics();
  core.circle(0, 0, 7).fill(0xe58a67).stroke({ color: 0xffeadb, width: 1, alpha: 0.9 });

  // Eye
  const eye = new pixi.Graphics();
  eye.circle(2, -2, 1.4).fill(0x302a25);

  container.addChild(halo, ring, core, eye);

  // Store references for animation
  const agentContainer = container as Container & { halo: Graphics; ring: Graphics; core: Graphics };
  agentContainer.halo = halo;
  agentContainer.ring = ring;
  agentContainer.core = core;

  return container;
}

function redrawRoute(graphics: Graphics, points: readonly { x: number; y: number }[]): void {
  graphics.clear();
  if (points.length < 2) return;

  // Main path
  graphics.moveTo(points[0]!.x, points[0]!.y);
  for (const point of points.slice(1)) graphics.lineTo(point.x, point.y);
  graphics.stroke({ color: 0xd68667, width: 2, alpha: 0.62 });

  // Glow path
  const glowGraphics = new Graphics();
  glowGraphics.moveTo(points[0]!.x, points[0]!.y);
  for (const point of points.slice(1)) glowGraphics.lineTo(point.x, point.y);
  glowGraphics.stroke({ color: 0xffaa66, width: 6, alpha: 0.15 });
  graphics.addChild(glowGraphics);
}

function addText(
  pixi: typeof import("pixi.js"),
  parent: Container,
  value: string,
  x: number,
  y: number,
  size: number,
  color: number,
  align: "left" | "center" = "left"
): Text {
  const text = new pixi.Text({
    text: value,
    style: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: size, fill: color, align, letterSpacing: 0.7 }
  });
  text.anchor.set(align === "center" ? 0.5 : 0, 0.5);
  text.position.set(x, y);
  parent.addChild(text);
  return text;
}

function toMapPoint(point: Readonly<{ x: number; y: number }>): { x: number; y: number } {
  return { x: point.x * MAP_WIDTH, y: point.y * MAP_HEIGHT };
}

export default EnhancedHeistMap;