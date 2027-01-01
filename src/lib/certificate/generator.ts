import { createCanvas, Canvas, CanvasRenderingContext2D } from "canvas";
import { type Certificate } from "./types";

const WIDTH = 1200;
const HEIGHT = 1600;

// IBM-style minimal document palette, branded to Cyber Arcade
const COLORS = {
  paper: "#f5f5f5",
  mat: "#ffffff",
  ink: "#161616",
  inkSoft: "#525252",
  muted: "#6f6f6f",
  line: "#a8a8a8",
  lineSoft: "#d8d8d8",
  band: "#ededed",
  navy: "#1b1450",
  teal: "#12c8b8",
  coral: "#ff4e77",
  gold: "#ffb52b"
};

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Shield
  ctx.beginPath();
  ctx.moveTo(50, 4);
  ctx.bezierCurveTo(30, 14, 14, 19, 14, 19);
  ctx.lineTo(14, 48);
  ctx.bezierCurveTo(14, 72, 30, 88, 50, 96);
  ctx.bezierCurveTo(70, 88, 86, 72, 86, 48);
  ctx.lineTo(86, 19);
  ctx.bezierCurveTo(86, 19, 70, 14, 50, 4);
  ctx.closePath();
  ctx.fillStyle = COLORS.navy;
  ctx.fill();

  // Arcade screen
  drawRoundedRect(ctx, 28, 27, 44, 34, 7);
  ctx.fillStyle = COLORS.teal;
  ctx.fill();
  drawRoundedRect(ctx, 34, 33, 32, 20, 4);
  ctx.fillStyle = COLORS.navy;
  ctx.fill();

  // Lightning bolt
  ctx.beginPath();
  ctx.moveTo(54, 34);
  ctx.lineTo(42, 46);
  ctx.lineTo(50, 46);
  ctx.lineTo(46, 55);
  ctx.lineTo(59, 42);
  ctx.lineTo(51, 42);
  ctx.closePath();
  ctx.fillStyle = COLORS.gold;
  ctx.fill();

  // Gamepad base + coral joystick
  drawRoundedRect(ctx, 30, 65, 40, 12, 6);
  ctx.fillStyle = "#e8e6ff";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(42, 70, 3, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.coral;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(58, 70, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.teal;
  ctx.fill();

  ctx.restore();
}

function drawRadarChart(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  skills: Record<string, number>,
  maxScore = 100
): void {
  const skillNames = Object.keys(skills);
  if (skillNames.length < 3) {
    ctx.font = "14px Arial, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Skill mastery data", centerX, centerY);
    return;
  }
  const angleStep = (Math.PI * 2) / skillNames.length;

  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, (radius / 5) * i, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.lineSoft;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  skillNames.forEach((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    ctx.strokeStyle = COLORS.lineSoft;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  ctx.beginPath();
  skillNames.forEach((skill, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const r = radius * Math.min(1, skills[skill] / maxScore);
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(18, 200, 184, 0.16)";
  ctx.fill();
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  skillNames.forEach((skill, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const labelRadius = radius + 34;
    const x = centerX + Math.cos(angle) * labelRadius;
    const y = centerY + Math.sin(angle) * labelRadius;
    ctx.font = "bold 11px Arial, sans-serif";
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(skill.toUpperCase(), x, y);
    ctx.font = "11px Arial, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(`${skills[skill]}%`, x, y + 17);
  });
}

function drawSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.mat;
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 9, 0, Math.PI * 2);
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = COLORS.navy;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  drawLogoMark(ctx, cx - 32, cy - 38, 64);

  ctx.font = "bold 9px Arial, sans-serif";
  ctx.fillStyle = COLORS.navy;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CYBER ARCADE", cx, cy + 40);
  ctx.font = "8px Arial, sans-serif";
  ctx.fillStyle = COLORS.muted;
  ctx.fillText("VERIFIED", cx, cy + 54);
  ctx.restore();
}

function drawQr(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, seed: string): void {
  const cells = 17;
  const cell = size / cells;
  ctx.fillStyle = COLORS.mat;
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size, size);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;

  const finder = (col: number, row: number): boolean => {
    const inBox = (cx: number, cy: number): number => Math.max(Math.abs(col - cx), Math.abs(row - cy));
    return inBox(3, 3) <= 3 || inBox(cells - 4, 3) <= 3 || inBox(3, cells - 4) <= 3;
  };

  ctx.fillStyle = COLORS.ink;
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const bit = ((hash >>> ((row * cells + col) % 29)) + row * 7 + col * 13) % 3 === 0;
      const inFinderZone = (col <= 7 && row <= 7) || (col >= cells - 8 && row <= 7) || (col <= 7 && row >= cells - 8);
      if (inFinderZone ? finder(col, row) : bit) {
        ctx.fillRect(x + col * cell, y + row * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

export function generateCertificateCanvas(certificate: Certificate): Canvas {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  // Light document background with thin gray frame (IBM-style layout reference)
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, WIDTH - 48, HEIGHT - 48);
  ctx.fillStyle = COLORS.mat;
  ctx.fillRect(40, 40, WIDTH - 80, HEIGHT - 80);
  ctx.strokeStyle = COLORS.lineSoft;
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, WIDTH - 80, HEIGHT - 80);

  // Header: Cyber Arcade logo lockup + verification seal
  drawLogoMark(ctx, 90, 88, 72);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 30px Arial, Helvetica, sans-serif";
  ctx.fillText("CYBER ARCADE", 180, 100);
  ctx.font = "bold 11px Arial, Helvetica, sans-serif";
  ctx.fillStyle = COLORS.muted;
  ctx.fillText("LEARN · PLAY · SECURE", 182, 138);
  drawSeal(ctx, WIDTH - 150, 126, 62);

  ctx.strokeStyle = COLORS.lineSoft;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(90, 220);
  ctx.lineTo(WIDTH - 90, 220);
  ctx.stroke();

  // Completion statement
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.font = "20px Arial, Helvetica, sans-serif";
  ctx.fillText("This certificate is presented to", WIDTH / 2, 290);

  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 62px Arial, Helvetica, sans-serif";
  ctx.fillText(certificate.playerName.toUpperCase().slice(0, 34), WIDTH / 2, 345);

  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2 - 300, 440);
  ctx.lineTo(WIDTH / 2 + 300, 440);
  ctx.stroke();

  ctx.fillStyle = COLORS.inkSoft;
  ctx.font = "20px Arial, Helvetica, sans-serif";
  ctx.fillText("for the completion of", WIDTH / 2, 480);

  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 40px Arial, Helvetica, sans-serif";
  ctx.fillText("Cybersecurity Fundamentals", WIDTH / 2, 525);
  ctx.font = "18px Arial, Helvetica, sans-serif";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.fillText("Agent Heist · Arcade Defense Missions · Live AI Trust Lab", WIDTH / 2, 580);

  ctx.font = "16px Arial, Helvetica, sans-serif";
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`(${certificate.id})`, WIDTH / 2, 625);

  ctx.font = "15px Arial, Helvetica, sans-serif";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.fillText("According to the Cyber Arcade learning records of record", WIDTH / 2, 675);

  if (certificate.flawlessRun) {
    ctx.fillStyle = COLORS.navy;
    ctx.font = "bold 12px Arial, Helvetica, sans-serif";
    ctx.fillText("★ FLAWLESS RUN · DIRECTOR'S CLEARANCE ★", WIDTH / 2, 715);
  }

  // Summary strip: score, clearance, date
  const stripY = 760;
  ctx.fillStyle = COLORS.band;
  ctx.fillRect(90, stripY, WIDTH - 180, 92);
  const summary: Array<[string, string]> = [
    ["FINAL SCORE", `${certificate.finalScore}/100`],
    ["CLEARANCE", certificate.clearanceLevel.replace("_", " ")],
    ["COMPLETED", new Date(certificate.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })]
  ];
  summary.forEach(([label, value], index) => {
    const x = 90 + (WIDTH - 180) * (index / 3) + 20;
    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.muted;
    ctx.font = "bold 11px Arial, Helvetica, sans-serif";
    ctx.fillText(label, x, stripY + 18);
    ctx.fillStyle = COLORS.ink;
    ctx.font = "bold 20px Arial, Helvetica, sans-serif";
    ctx.fillText(value, x, stripY + 42);
  });

  // Campaigns
  let y = 895;
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 16px Arial, Helvetica, sans-serif";
  ctx.fillText("CAMPAIGNS COMPLETED", 90, y);
  y += 34;
  certificate.campaigns.forEach((campaign) => {
    ctx.fillStyle = campaign.completed ? COLORS.ink : COLORS.muted;
    ctx.font = "14px Arial, Helvetica, sans-serif";
    ctx.fillText(`${campaign.completed ? "✓" : "—"}  ${campaign.name}`, 100, y);
    ctx.textAlign = "right";
    ctx.fillText(`${campaign.score}%`, WIDTH - 100, y);
    ctx.textAlign = "left";
    ctx.strokeStyle = COLORS.lineSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(100, y + 22);
    ctx.lineTo(WIDTH - 100, y + 22);
    ctx.stroke();
    y += 34;
  });

  // Skill mastery radar
  const radarY = Math.max(1080, y + 28);
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 16px Arial, Helvetica, sans-serif";
  ctx.fillText("SKILL MASTERY", 90, radarY);
  drawRadarChart(ctx, 320, radarY + 165, 108, certificate.skillMastery);

  // Badges + verification block to the right of the radar
  const rightX = 600;
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 16px Arial, Helvetica, sans-serif";
  ctx.fillText("BADGES EARNED", rightX, radarY);
  let badgeX = rightX;
  let badgeY = radarY + 38;
  ctx.font = "bold 12px Arial, Helvetica, sans-serif";
  certificate.badges.forEach((badge) => {
    const badgeWidth = Math.min(230, ctx.measureText(badge).width + 26);
    if (badgeX + badgeWidth > WIDTH - 90) {
      badgeX = rightX;
      badgeY += 38;
    }
    drawRoundedRect(ctx, badgeX, badgeY, badgeWidth, 28, 6);
    ctx.fillStyle = COLORS.band;
    ctx.fill();
    ctx.strokeStyle = COLORS.lineSoft;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(badge.slice(0, 26), badgeX + 13, badgeY + 14);
    badgeX += badgeWidth + 10;
  });

  ctx.textBaseline = "top";
  ctx.fillStyle = COLORS.muted;
  ctx.font = "11px Arial, Helvetica, sans-serif";
  ctx.fillText(`VERIFICATION: SHA-256 ${certificate.verificationHash.slice(0, 32)}...`, rightX, radarY + 190);
  ctx.fillText("Scan or visit the URL below to verify this credential.", rightX, radarY + 210);
  drawQr(ctx, rightX, radarY + 232, 100, certificate.verificationHash);
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 11px Arial, Helvetica, sans-serif";
  ctx.fillText("/verify/" + certificate.id, rightX + 112, radarY + 255);
  ctx.fillStyle = COLORS.muted;
  ctx.font = "10px Arial, Helvetica, sans-serif";
  ctx.fillText("Cyber Arcade", rightX + 112, radarY + 275);
  ctx.fillText("Public Registry", rightX + 112, radarY + 290);

  // Signature + date footer
  const footerY = HEIGHT - 190;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(90, footerY);
  ctx.lineTo(370, footerY);
  ctx.moveTo(WIDTH - 370, footerY);
  ctx.lineTo(WIDTH - 90, footerY);
  ctx.stroke();
  ctx.fillStyle = COLORS.inkSoft;
  ctx.font = "12px Arial, Helvetica, sans-serif";
  ctx.fillText("Cyber Arcade Program Director", 90, footerY + 12);
  ctx.textAlign = "right";
  ctx.fillText(new Date(certificate.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), WIDTH - 90, footerY + 12);

  // Required disclaimer
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.muted;
  ctx.font = "11px Arial, Helvetica, sans-serif";
  ctx.fillText(
    "Curriculum-completion certificate for a simulation game — not an accredited industry certification",
    WIDTH / 2,
    HEIGHT - 85
  );

  return canvas;
}

export function generateCertificatePNG(certificate: Certificate): Buffer {
  const canvas = generateCertificateCanvas(certificate);
  return canvas.toBuffer("image/png");
}

export function generateCertificateSVG(certificate: Certificate): string {
  const canvas = generateCertificateCanvas(certificate);
  return canvas.toDataURL("image/png");
}

export function renderCertificate(certificate: Certificate): Canvas {
  return generateCertificateCanvas(certificate);
}

export function renderProfilePage(profile: {
  playerName: string;
  xp: number;
  clearanceLevel: string;
  campaignProgress: Record<string, { completedLevels: number[]; currentLevel: number; masteryScores: Record<string, number> }>;
  totalTrapsDodged: number;
  totalTrapsTriggered: number;
  fastestIRResponse: number;
  reviewAccuracy: number;
  fieldManualNotes: Array<{ lessonId: string; title: string; timestamp: string; quizScore: number }>;
  badges: string[];
  streaks: { current: number; longest: number; lastActiveDate?: string };
  certificates: string[];
}): string {
  const clearanceOrder = ["ANALYST", "SECURITY_ENGINEER", "INCIDENT_RESPONDER", "RED_TEAM", "CISO"];
  const currentIndex = clearanceOrder.indexOf(profile.clearanceLevel);
  const nextClearance = currentIndex < clearanceOrder.length - 1 ? clearanceOrder[currentIndex + 1] : null;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Operative Profile — ${profile.playerName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Nunito", "Segoe UI", system-ui, sans-serif; background: #f3f6ff; color: #1b1450; min-height: 100vh; padding: 32px 20px; }
    .container { max-width: 1020px; width: 100%; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 26px; flex-wrap: wrap; gap: 16px; background: #fff; border: 2px solid #d9dff2; border-radius: 22px; padding: 22px 26px; box-shadow: 0 4px 0 #d8def3; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .logo { width: 56px; height: 56px; border-radius: 16px; background: #1b1450; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .logo img { width: 100%; height: 100%; }
    h1 { font: 900 34px "Arial Rounded MT Bold", "Nunito", sans-serif; letter-spacing: -1px; }
    .subtitle { color: #6b6696; font: 800 11px ui-monospace, monospace; letter-spacing: 1px; margin-top: 4px; }
    .clearance-badge { background: #fff3d1; border: 2px solid #ffb52b; color: #8a5700; padding: 10px 18px; border-radius: 999px; font: 900 12px ui-monospace, monospace; letter-spacing: .6px; }
    .panel { background: #fff; border: 2px solid #d9dff2; border-radius: 20px; padding: 24px; margin-bottom: 18px; box-shadow: 0 4px 0 #d8def3; }
    .panel-title { font: 900 12px ui-monospace, monospace; text-transform: uppercase; letter-spacing: 1px; color: #6c4be0; margin-bottom: 16px; display: flex; align-items: center; gap: 9px; }
    .panel-title::before { content: ''; width: 8px; height: 8px; border-radius: 3px; background: #ff4e77; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; }
    .stat { background: #f8f9ff; border: 2px solid #e7eefc; border-radius: 14px; padding: 16px; }
    .stat-label { font: 800 10px ui-monospace, monospace; text-transform: uppercase; letter-spacing: .6px; color: #6b6696; margin-bottom: 6px; }
    .stat-value { font: 900 28px "Arial Rounded MT Bold", "Nunito", sans-serif; color: #ff4e77; }
    .campaign-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .campaign-card { background: #f8f9ff; border: 2px solid #e7eefc; border-radius: 14px; padding: 16px; }
    .campaign-card.completed { border-color: #12c8b8; }
    .campaign-name { font: 900 15px "Arial Rounded MT Bold", "Nunito", sans-serif; margin-bottom: 10px; }
    .campaign-levels { display: flex; gap: 5px; margin-bottom: 10px; }
    .level { width: 28px; height: 28px; border: 2px solid #c1cae8; border-radius: 8px; display: flex; align-items: center; justify-content: center; font: 900 11px ui-monospace, monospace; }
    .level.completed { background: #12c8b8; border-color: #12c8b8; color: #fff; }
    .level.current { background: #ff4e77; border-color: #ff4e77; color: #fff; }
    .level.locked { color: #6b6696; }
    .campaign-mastery { display: flex; justify-content: space-between; font: 800 11px ui-monospace, monospace; color: #6b6696; }
    .badges-grid { display: flex; flex-wrap: wrap; gap: 9px; }
    .badge { display: inline-flex; align-items: center; gap: 6px; background: #fff3d1; border: 2px solid #ffb52b; color: #8a5700; padding: 8px 14px; border-radius: 999px; font: 900 11px ui-monospace, monospace; }
    .notes-list { max-height: 320px; overflow-y: auto; }
    .note-item { background: #f8f9ff; border: 2px solid #e7eefc; border-radius: 12px; padding: 12px 16px; margin-bottom: 8px; }
    .note-title { font-weight: 900; font-size: 13px; margin-bottom: 4px; }
    .note-meta { font: 800 10px ui-monospace, monospace; color: #6b6696; }
    .note-score { color: #12c8b8; font-weight: 900; }
    .empty-state { color: #6b6696; text-align: center; padding: 34px; font-size: 13px; }
    .streak-info { display: flex; gap: 36px; flex-wrap: wrap; }
    .streak-value { font: 900 34px "Arial Rounded MT Bold", "Nunito", sans-serif; color: #ffb52b; }
    .streak-label { font: 900 10px ui-monospace, monospace; text-transform: uppercase; letter-spacing: .7px; color: #6b6696; margin-top: 4px; }
    .next-clearance { margin-top: 6px; padding: 16px; background: #fff3d1; border: 2px solid #ffb52b; border-radius: 14px; }
    .progress-bar { height: 10px; background: #fff; border-radius: 999px; overflow: hidden; margin-top: 10px; }
    .progress-fill { height: 100%; background: #ff4e77; border-radius: 999px; }
    a { color: #6c4be0; }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <div class="brand">
        <div class="logo"><img src="/icons/cyber-arcade-mark.svg" alt="Cyber Arcade"></div>
        <div>
          <h1>${profile.playerName.toUpperCase()}</h1>
          <div class="subtitle">CYBER ARCADE · OPERATIVE DOSSIER</div>
        </div>
      </div>
      <div class="clearance-badge">${profile.clearanceLevel.replace("_", " ")}</div>
    </header>

    <div class="panel">
      <div class="panel-title">Core Metrics</div>
      <div class="stats-grid">
        <div class="stat"><div class="stat-label">Experience Points</div><div class="stat-value">${profile.xp.toLocaleString()}</div></div>
        <div class="stat"><div class="stat-label">Traps Dodged</div><div class="stat-value">${profile.totalTrapsDodged}</div></div>
        <div class="stat"><div class="stat-label">Traps Triggered</div><div class="stat-value">${profile.totalTrapsTriggered}</div></div>
        <div class="stat"><div class="stat-label">Fastest IR Response</div><div class="stat-value">${profile.fastestIRResponse > 0 ? profile.fastestIRResponse + 's' : '—'}</div></div>
        <div class="stat"><div class="stat-label">Review Accuracy</div><div class="stat-value">${profile.reviewAccuracy}%</div></div>
        <div class="stat"><div class="stat-label">Certificates</div><div class="stat-value">${profile.certificates.length}</div></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Streaks</div>
      <div class="streak-info">
        <div><div class="streak-value">${profile.streaks.current}</div><div class="streak-label">Current Streak</div></div>
        <div><div class="streak-value">${profile.streaks.longest}</div><div class="streak-label">Longest Streak</div></div>
        ${profile.streaks.lastActiveDate ? `<div><div class="streak-value" style="font-size:14px">${new Date(profile.streaks.lastActiveDate).toLocaleDateString()}</div><div class="streak-label">Last Active</div></div>` : ''}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Campaign Progress</div>
      <div class="campaign-grid">
        ${Object.entries(profile.campaignProgress).map(([id, progress]) => `
          <div class="campaign-card ${progress.completedLevels.length > 0 ? 'completed' : ''}">
            <div class="campaign-name">${id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
            <div class="campaign-levels">
              ${[1, 2, 3, 4, 5].map(l => `<div class="level ${progress.completedLevels.includes(l) ? 'completed' : (progress.currentLevel === l ? 'current' : 'locked')}">${l}</div>`).join('')}
            </div>
            <div class="campaign-mastery">
              <span>Levels: ${progress.completedLevels.length}/5</span>
              <span>Mastery: ${Math.round(Object.values(progress.masteryScores).reduce((a, b) => a + b, 0) / Math.max(Object.keys(progress.masteryScores).length, 1))}%</span>
            </div>
          </div>
        `).join('')}
        ${Object.keys(profile.campaignProgress).length === 0 ? '<div class="empty-state">No campaign progress yet. Complete runs to unlock campaigns.</div>' : ''}
      </div>
    </div>

    ${nextClearance ? `
    <div class="panel">
      <div class="panel-title">Next Clearance · ${nextClearance.replace("_", " ")}</div>
      <div class="next-clearance">
        <strong style="font:900 18px 'Arial Rounded MT Bold', sans-serif">${nextClearance.replace("_", " ")}</strong>
        <div class="progress-bar"><div class="progress-fill" style="width: ${Math.min((profile.xp / 10000) * 100, 100)}%"></div></div>
        <div style="margin-top:8px;font:800 11px ui-monospace,monospace;color:#6b6696">${profile.xp.toLocaleString()} / 10,000 XP</div>
      </div>
    </div>` : ''}

    <div class="panel">
      <div class="panel-title">Skill Mastery Radar</div>
      <div style="text-align:center"><canvas id="skill-radar" width="400" height="400" style="max-width:100%;height:auto"></canvas></div>
    </div>

    <div class="panel">
      <div class="panel-title">Badges Earned</div>
      <div class="badges-grid">${profile.badges.length > 0 ? profile.badges.map(b => `<span class="badge">🏅 ${b}</span>`).join('') : '<div class="empty-state">No badges earned yet</div>'}</div>
    </div>

    <div class="panel">
      <div class="panel-title">Field Manual Notes (${profile.fieldManualNotes.length})</div>
      <div class="notes-list">
        ${profile.fieldManualNotes.length > 0 ? profile.fieldManualNotes.map(note => `
          <div class="note-item">
            <div class="note-title">${note.title}</div>
            <div class="note-meta">Lesson: ${note.lessonId} · ${new Date(note.timestamp).toLocaleDateString()} · <span class="note-score">Quiz: ${note.quizScore}%</span></div>
          </div>
        `).join('') : '<div class="empty-state">No field manual notes yet. Complete lessons to add entries.</div>'}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Certificates (${profile.certificates.length})</div>
      <div class="notes-list">
        ${profile.certificates.length > 0 ? profile.certificates.map(certId => `
          <div class="note-item" style="display:flex;justify-content:space-between;align-items:center"><span style="font:900 12px ui-monospace,monospace">${certId}</span><a href="/verify/${certId}">Verify →</a></div>
        `).join('') : '<div class="empty-state">No certificates earned yet</div>'}
      </div>
    </div>
  </div>
  <script>
    const skills = ${JSON.stringify(Object.entries(profile.campaignProgress).reduce((acc, [_, progress]) => {
      Object.entries(progress.masteryScores).forEach(([skill, score]) => { acc[skill] = Math.max(acc[skill] || 0, score); });
      return acc;
    }, {} as Record<string, number>))};
    const canvas = document.getElementById('skill-radar');
    const ctx = canvas.getContext('2d');
    const W = 400, H = 400, CX = W / 2, CY = H / 2, R = 150;
    ctx.fillStyle = '#f8f9ff'; ctx.fillRect(0, 0, W, H);
    const names = Object.keys(skills);
    if (names.length > 0) {
      const step = (Math.PI * 2) / names.length;
      for (let i = 1; i <= 5; i++) {
        ctx.beginPath(); ctx.arc(CX, CY, (R / 5) * i, 0, Math.PI * 2);
        ctx.strokeStyle = '#d9dff2'; ctx.lineWidth = 1; ctx.stroke();
      }
      names.forEach((_, i) => {
        const a = i * step - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(CX + Math.cos(a) * R, CY + Math.sin(a) * R);
        ctx.strokeStyle = '#d9dff2'; ctx.stroke();
      });
      ctx.beginPath();
      names.forEach((name, i) => {
        const a = i * step - Math.PI / 2;
        const r = R * (skills[name] / 100);
        const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(18, 200, 184, 0.22)'; ctx.fill();
      ctx.strokeStyle = '#12c8b8'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = 'bold 11px ui-monospace, monospace'; ctx.fillStyle = '#1b1450';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      names.forEach((name, i) => {
        const a = i * step - Math.PI / 2;
        const x = CX + Math.cos(a) * (R + 25), y = CY + Math.sin(a) * (R + 25);
        ctx.fillText(name.toUpperCase(), x, y);
        ctx.fillStyle = '#6b6696'; ctx.fillText(skills[name] + '%', x, y + 16);
        ctx.fillStyle = '#1b1450';
      });
    } else {
      ctx.font = '14px ui-monospace, monospace'; ctx.fillStyle = '#6b6696';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('No skill data yet — complete runs to unlock', CX, CY);
    }
  </script>
</body>
</html>`;
}

export function renderVerificationPage(verification: { verified: boolean; certificate: Certificate; verifiedAt: string }): string {
  const { certificate, verifiedAt } = verification;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate Verification — ${certificate.id}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Nunito", "Segoe UI", system-ui, sans-serif; background: #f5f5f5; color: #161616; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px; }
    .container { max-width: 820px; width: 100%; }
    .panel { background: #fff; border: 2px solid #a8a8a8; border-radius: 4px; padding: 40px; }
    .header { border-bottom: 1px solid #d8d8d8; padding-bottom: 24px; margin-bottom: 24px; }
    .logo { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
    .logo img { width: 48px; height: 48px; }
    .logo strong { font: 900 22px "Arial Rounded MT Bold", "Nunito", sans-serif; letter-spacing: .5px; color: #1b1450; }
    h1 { font: bold 32px Arial, Helvetica, sans-serif; }
    .subtitle { color: #6f6f6f; font-size: 13px; margin-top: 6px; }
    .status { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 4px; font: bold 12px Arial, sans-serif; margin-top: 18px; letter-spacing: .6px; }
    .status.valid { background: #dcf9ee; border: 1px solid #12c8b8; color: #0d6b4a; }
    .status.invalid { background: #ffe8ee; border: 1px solid #ff4e77; color: #a02043; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-top: 24px; }
    .field { background: #f5f5f5; border: 1px solid #d8d8d8; border-radius: 4px; padding: 14px; }
    .field-label { font: bold 10px Arial, sans-serif; text-transform: uppercase; letter-spacing: 1px; color: #6f6f6f; margin-bottom: 5px; }
    .field-value { font-size: 15px; font-weight: 700; }
    .verification-hash { font: 11px ui-monospace, monospace; word-break: break-all; font-weight: 400; }
    .footer { margin-top: 28px; padding-top: 20px; border-top: 1px solid #d8d8d8; text-align: center; color: #6f6f6f; font-size: 11px; }
    a { color: #6c4be0; }
    .campaigns, .badges { margin-top: 24px; }
    .campaigns h3, .badges h3 { font: bold 12px Arial, sans-serif; text-transform: uppercase; letter-spacing: 1px; color: #6f6f6f; margin-bottom: 10px; }
    .campaign-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e5e5; font-size: 13px; }
    .campaign-item:last-child { border-bottom: none; }
    .badge { display: inline-block; background: #fff3d1; border: 1px solid #ffb52b; color: #8a5700; padding: 5px 11px; border-radius: 999px; font: 800 11px ui-monospace, monospace; margin: 4px 8px 4px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="panel">
      <div class="header">
        <div class="logo">
          <img src="/icons/cyber-arcade-mark.svg" alt="Cyber Arcade">
          <strong>CYBER ARCADE</strong>
        </div>
        <h1>Certificate Verification</h1>
        <div class="subtitle">According to the Cyber Arcade learning records of record</div>
        <div class="status ${verification.verified ? 'valid' : 'invalid'}">
          ${verification.verified ? `✓ VERIFIED${certificate.flawlessRun ? " · FLAWLESS RUN" : ""}` : "✗ NOT VERIFIED"}
        </div>
      </div>

      <div class="grid">
        <div class="field"><div class="field-label">Certificate ID</div><div class="field-value">${certificate.id}</div></div>
        <div class="field"><div class="field-label">Presented to</div><div class="field-value">${certificate.playerName.toUpperCase()}</div></div>
        <div class="field"><div class="field-label">Final Score</div><div class="field-value">${certificate.finalScore}/100</div></div>
        <div class="field"><div class="field-label">Clearance Level</div><div class="field-value">${certificate.clearanceLevel.replace("_", " ")}</div></div>
        <div class="field"><div class="field-label">Completed</div><div class="field-value">${new Date(certificate.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div></div>
        <div class="field"><div class="field-label">Verified</div><div class="field-value">${new Date(verifiedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div></div>
      </div>

      <div class="field" style="margin-top:20px">
        <div class="field-label">Verification Hash (SHA-256)</div>
        <div class="field-value verification-hash">${certificate.verificationHash}</div>
      </div>

      <div class="campaigns">
        <h3>Campaigns Completed</h3>
        ${certificate.campaigns.map(c => `<div class="campaign-item"><span>${c.name}</span><span style="color:${c.completed ? '#0d6b4a' : '#6f6f6f'}">${c.completed ? '✓' : '—'} ${c.score}%</span></div>`).join('')}
      </div>

      <div class="badges">
        <h3>Badges Earned</h3>
        ${certificate.badges.length > 0 ? certificate.badges.map(b => `<span class="badge">🏅 ${b}</span>`).join('') : '<p style="color:#6f6f6f;font-size:13px">No badges earned yet</p>'}
      </div>

      <div class="footer">
        <p>Curriculum-completion certificate for a simulation game — not an accredited industry certification</p>
        <p style="margin-top:8px">Public verification record: <a href="/verify/${certificate.id}">/verify/${certificate.id}</a></p>
      </div>
    </div>
  </div>
</body>
</html>`;
}
