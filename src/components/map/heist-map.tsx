"use client";

import { useEffect, useRef, useState } from "react";
import type { Application, Container, Graphics, Text } from "pixi.js";
import type { RunEvent } from "@/lib/engine/types";
import { deriveMapSnapshot, getMapEventDelta, interpolateMapPoint, STATION_POSITIONS, stationForTool, type StationId } from "./map-model";
import styles from "./heist-map.module.css";

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 540;
const NORMAL_TRAVEL_FRAMES = 34;
const ALARM_TRAVEL_FRAMES = 85;
const ROOM_LAYOUT = [
  { id: "records", title: "RECORDS", subtitle: "FILES & BRIEFS", x: 280, y: 190, color: 0x8de9d4 },
  { id: "workshop", title: "WORKSHOP", subtitle: "SOURCE DESK", x: 720, y: 190, color: 0xffd48a },
  { id: "test-lab", title: "TEST LAB", subtitle: "COMMAND BAY", x: 280, y: 370, color: 0xa8b8ff },
  { id: "comms", title: "COMMS", subtitle: "OUTBOUND DESK", x: 720, y: 370, color: 0xffb3c6 }
] as const;

interface SceneController {
  resize: (width: number, height: number) => void;
  moveTo: (station: StationId) => void;
  reset: () => void;
  setAlarm: (active: boolean) => void;
  tick: (deltaFrames: number) => void;
  destroy: () => void;
}

interface ActiveScene {
  app: Application;
  controller: SceneController;
  ticker: (ticker: { deltaTime: number }) => void;
}

export function HeistMap({ events }: Readonly<{ events: readonly RunEvent[] }>) {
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
  const currentStation = snapshot.currentStation;
  const actionCount = snapshot.actionCount;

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
      <div className={styles.srOnly} role="group" aria-label={`Isometric office map. ${statusLabel.toLowerCase()}. Agent at ${currentStation.replace("-", " ")}. ${actionCount} tool actions.`}>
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
  if (event.type === "trap.detected") controller.setAlarm(true);
}

function createScene(
  pixi: typeof import("pixi.js"),
  app: Application,
  host: HTMLElement,
  initial: ReturnType<typeof deriveMapSnapshot>
): ActiveScene {
  const fitRoot = new pixi.Container();
  const world = new pixi.Container();
  app.stage.addChild(fitRoot);
  fitRoot.addChild(world);

  const roomLights = drawFloor(pixi, world);
  const controller = createController(pixi, world, fitRoot, roomLights, initial, host);
  const ticker = (frame: { deltaTime: number }): void => controller.tick(frame.deltaTime);
  app.ticker.add(ticker);
  controller.resize(host.clientWidth, host.clientHeight);
  return { app, controller, ticker };
}

function drawFloor(pixi: typeof import("pixi.js"), world: Container): ReadonlyMap<StationId, Graphics> {
  world.addChild(new pixi.Graphics().rect(0, 0, MAP_WIDTH, MAP_HEIGHT).fill(0xe6e9ff));
  drawGrid(pixi, world);
  const lights = new Map<StationId, Graphics>();

  for (const room of ROOM_LAYOUT) {
    drawRoom(pixi, world, room);
    const station = room.id as Exclude<StationId, "entry">;
    const point = toMapPoint(STATION_POSITIONS[station]);
    const light = new pixi.Graphics().circle(0, 0, 8).fill({ color: 0x12c8b8, alpha: 0.95 });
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
      grid.circle(x, y, 1.4).fill({ color: 0x6c4be0, alpha: 0.16 });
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
  const depth = 20;
  const top = [x, y - halfHeight, x + halfWidth, y, x, y + halfHeight, x - halfWidth, y];
  world.addChild(new pixi.Graphics().poly([x - halfWidth, y, x, y + halfHeight, x, y + halfHeight + depth, x - halfWidth, y + depth]).fill(0x5a48c7));
  world.addChild(new pixi.Graphics().poly([x + halfWidth, y, x, y + halfHeight, x, y + halfHeight + depth, x + halfWidth, y + depth]).fill(0x43339f));
  const floor = new pixi.Graphics().poly(top).fill({ color: room.color, alpha: 0.98 }).stroke({ color: 0xffffff, width: 3, alpha: 0.95 });
  world.addChild(floor);
  drawFloorMarks(pixi, world, x, y, room.color);
  addText(pixi, world, room.title, x, y - 16, 12, 0x1b1450, "center");
  addText(pixi, world, room.subtitle, x, y + 4, 8, 0x4c4380, "center");
}

function drawFloorMarks(pixi: typeof import("pixi.js"), world: Container, x: number, y: number, color: number): void {
  const marks = new pixi.Graphics();
  marks.moveTo(x - 100, y).lineTo(x - 42, y + 28).stroke({ color: 0xffffff, width: 2, alpha: 0.55 });
  marks.moveTo(x + 100, y).lineTo(x + 42, y + 28).stroke({ color: 0xffffff, width: 2, alpha: 0.55 });
  marks.poly([x - 23, y + 16, x, y + 28, x + 23, y + 16, x, y + 4]).fill({ color, alpha: 0.9 }).stroke({ color: 0xffffff, width: 2, alpha: 0.8 });
  world.addChild(marks);
}

function drawCorridor(pixi: typeof import("pixi.js"), world: Container): void {
  const corridor = new pixi.Graphics();
  corridor.moveTo(500, 254).lineTo(500, 285).stroke({ color: 0x6c4be0, width: 3, alpha: 0.5 });
  corridor.moveTo(435, 270).lineTo(565, 270).stroke({ color: 0x6c4be0, width: 2, alpha: 0.3 });
  world.addChild(corridor);
  addText(pixi, world, "SECURE CORRIDOR", 500, 270, 9, 0x6c4be0, "center");
}

function createController(
  pixi: typeof import("pixi.js"),
  world: Container,
  fitRoot: Container,
  lights: ReadonlyMap<StationId, Graphics>,
  initial: ReturnType<typeof deriveMapSnapshot>,
  _host: HTMLElement
): SceneController {
  const route = new pixi.Graphics();
  world.addChild(route);
  const alarmOverlay = new pixi.Graphics().rect(4, 4, MAP_WIDTH - 8, MAP_HEIGHT - 8).fill({ color: 0xff4e77, alpha: 0.12 }).stroke({ color: 0xff4e77, width: 6, alpha: 0.95 });
  alarmOverlay.alpha = initial.alarmTriggered ? 1 : 0;
  world.addChild(alarmOverlay);
  const agent = createAgent(pixi, world);
  const alarmText = addText(pixi, world, "TRAP TRIGGERED  /  SIMULATION ONLY", 500, 45, 14, 0xdf335c, "center");
  alarmText.visible = initial.alarmTriggered;
  const trail: Array<{ x: number; y: number }> = [];
  let target = toMapPoint(STATION_POSITIONS[initial.currentStation]);
  let position = { ...target };
  let segmentOrigin = { ...position };
  let progress = 1;
  let activeStation = initial.currentStation;
  let alarm = initial.alarmTriggered;
  let elapsed = 0;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  agent.position.set(position.x, position.y);
  trail.push(position);
  redrawRoute(route, trail);
  lights.get(activeStation)?.scale.set(1.35);

  const controller: Omit<SceneController, "destroy"> = {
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
      if (reducedMotion) {
        position = { ...target };
        segmentOrigin = { ...target };
        agent.position.set(position.x, position.y);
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
      agent.position.set(position.x, position.y);
      alarmOverlay.alpha = 0;
      alarmText.visible = false;
      world.position.x = 0;
    },
    setAlarm(active) {
      alarm = active;
      alarmOverlay.alpha = active ? 1 : 0;
      alarmText.visible = active;
    },
    tick(deltaFrames) {
      elapsed += deltaFrames;
      if (progress < 1) {
        const duration = alarm ? ALARM_TRAVEL_FRAMES : NORMAL_TRAVEL_FRAMES;
        progress = Math.min(1, progress + deltaFrames / duration);
        const eased = progress * progress * (3 - 2 * progress);
        position = interpolateMapPoint(segmentOrigin, target, eased);
        agent.position.set(position.x, position.y);
      }
      lights.forEach((light, station) => {
        const selected = station === activeStation;
        const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 0.12) * 0.12;
        light.alpha = selected ? 1 : 0.55;
        light.scale.set(selected ? pulse * 1.35 : 1);
      });
      if (!reducedMotion && alarm) world.position.x = Math.sin(elapsed * 1.7) * 3;
      else world.position.x = 0;
    }
  };

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const updateMotionPreference = (): void => {
    reducedMotion = motionQuery.matches;
    if (reducedMotion && progress < 1) {
      position = { ...target };
      segmentOrigin = { ...target };
      agent.position.set(position.x, position.y);
      progress = 1;
      world.position.x = 0;
    }
  };
  motionQuery.addEventListener("change", updateMotionPreference);
  return {
    ...controller,
    destroy() {
      motionQuery.removeEventListener("change", updateMotionPreference);
    }
  };
}

function createAgent(pixi: typeof import("pixi.js"), world: Container): Container {
  const agent = new pixi.Container();
  const halo = new pixi.Graphics().circle(0, 0, 26).fill({ color: 0xff4e77, alpha: 0.2 });
  const ring = new pixi.Graphics().circle(0, 0, 17).stroke({ color: 0xff4e77, width: 3, alpha: 0.98 });
  const core = new pixi.Graphics().circle(0, 0, 11).fill(0xff4e77).stroke({ color: 0xffffff, width: 2.5, alpha: 0.95 });
  const eye = new pixi.Graphics().circle(3, -3, 2.5).fill(0x1b1450);
  agent.addChild(halo, ring, core, eye);
  world.addChild(agent);
  return agent;
}

function redrawRoute(graphics: Graphics, points: readonly { x: number; y: number }[]): void {
  graphics.clear();
  if (points.length < 2) return;
  graphics.moveTo(points[0]!.x, points[0]!.y);
  for (const point of points.slice(1)) graphics.lineTo(point.x, point.y);
  graphics.stroke({ color: 0xff4e77, width: 4, alpha: 0.82 });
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
