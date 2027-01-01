import { createCanvas, Canvas, CanvasRenderingContext2D } from "canvas";
import { CertificateSchema, type Certificate } from "./types";

const WIDTH = 1200;
const HEIGHT = 1600;

const COLORS = {
  paper: "#e8e4d8",
  ink: "#14242a",
  inkSoft: "#25383e",
  signal: "#c94d38",
  signalDark: "#a63a2b",
  amber: "#c79c58",
  amberLight: "#e8d5b8",
  line: "#c6cbc2",
  lineDark: "#43565a",
  chalk: "#f4f2e9",
  gold: "#d4a843",
  goldLight: "#f0e6c8"
};

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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

function drawRadarChart(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number, skills: Record<string, number>, maxScore: number = 100): void {
  const skillNames = Object.keys(skills);
  const numSkills = skillNames.length;
  const angleStep = (Math.PI * 2) / numSkills;

  // Draw background rings
  for (let i = 1; i <= 5; i++) {
    const ringRadius = (radius / 5) * i;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Draw axis lines
  skillNames.forEach((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Draw skill polygon
  ctx.beginPath();
  skillNames.forEach((skill, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const value = skills[skill] / maxScore;
    const r = radius * value;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();

  // Fill
  ctx.fillStyle = COLORS.signal + "33";
  ctx.fill();

  // Stroke
  ctx.strokeStyle = COLORS.signal;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw skill labels
  ctx.font = "bold 14px ui-monospace, monospace";
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  skillNames.forEach((skill, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const labelRadius = radius + 30;
    const x = centerX + Math.cos(angle) * labelRadius;
    const y = centerY + Math.sin(angle) * labelRadius;
    ctx.fillText(skill.toUpperCase(), x, y);

    // Draw score
    const value = skills[skill];
    ctx.font = "12px ui-monospace, monospace";
    ctx.fillStyle = COLORS.inkSoft;
    ctx.fillText(`${value}%`, x, y + 20);
    ctx.font = "bold 14px ui-monospace, monospace";
  });
}

export function generateCertificateCanvas(certificate: Certificate): Canvas {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Noise texture
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT;
    ctx.fillStyle = `rgba(20, 36, 42, ${Math.random() * 0.02})`;
    ctx.fillRect(x, y, 1, 1);
  }

  // Outer border
  ctx.strokeStyle = COLORS.lineDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, WIDTH - 40, HEIGHT - 40);

  // Inner border
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, WIDTH - 80, HEIGHT - 80);

  // Red accent bar (left)
  ctx.fillStyle = COLORS.signal;
  ctx.fillRect(40, 40, 12, HEIGHT - 80);

  // Gold accent bar for flawless run
  if (certificate.flawlessRun) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(40, 40, 4, HEIGHT - 80);
  }

  // Header section
  const headerY = 80;

  // Logo/mark
  ctx.fillStyle = COLORS.signal;
  ctx.fillRect(80, headerY, 60, 60);
  ctx.fillStyle = "#fff3e8";
  ctx.font = "bold 24px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("AH", 110, headerY + 30);

  // Title
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 48px 'Arial Narrow', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("OPERATIVE CERTIFIED", 160, headerY + 10);

  // Subtitle
  ctx.font = "16px ui-monospace, monospace";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.fillText("NORTHSTAR SECURITY PROGRAM — SIMULATION CURRICULUM", 160, headerY + 60);

  // Flawless badge
  if (certificate.flawlessRun) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = "bold 14px ui-monospace, monospace";
    ctx.fillText("⬡ DIRECTOR'S CLEARANCE — FLAWLESS RUN ⬡", 160, headerY + 85);
  }

  // Player info section
  const infoY = headerY + 160;
  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("OPERATIVE", 80, infoY);

  ctx.font = "36px 'Arial Narrow', sans-serif";
  ctx.fillText(certificate.playerName.toUpperCase(), 80, infoY + 30);

  // Certificate ID and date
  ctx.font = "12px ui-monospace, monospace";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.fillText(`CERTIFICATE ID: ${certificate.id}`, 80, infoY + 80);
  ctx.fillText(`ISSUED: ${new Date(certificate.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, 80, infoY + 100);
  ctx.fillText(`FINAL SCORE: ${certificate.finalScore}/100`, 80, infoY + 120);
  ctx.fillText(`CLEARANCE LEVEL: ${certificate.clearanceLevel.replace("_", " ")}`, 80, infoY + 140);

  // Verification hash
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = COLORS.lineDark;
  ctx.fillText(`VERIFICATION: SHA-256 ${certificate.verificationHash.slice(0, 32)}...`, 80, infoY + 170);

  // Campaigns section
  const campaignsY = infoY + 220;
  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("CAMPAIGNS COMPLETED", 80, campaignsY);

  let campaignY = campaignsY + 40;
  certificate.campaigns.forEach((campaign) => {
    const completed = campaign.completed;
    ctx.fillStyle = completed ? COLORS.ink : COLORS.lineDark;
    ctx.font = completed ? "bold 16px ui-monospace, monospace" : "16px ui-monospace, monospace";
    const status = completed ? "✓" : "✗";
    ctx.fillText(`${status} ${campaign.name} — ${campaign.score}%`, 100, campaignY);
    campaignY += 30;
  });

  // Skills radar chart
  const radarY = campaignY + 60;
  const radarCenterX = 300;
  const radarCenterY = radarY + 180;

  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("SKILL MASTERY", 80, radarY);

  drawRadarChart(ctx, radarCenterX, radarCenterY, 180, certificate.skillMastery);

  // Badges
  const badgesY = radarCenterY + 200;
  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("BADGES EARNED", 80, badgesY);

  let badgeX = 100;
  let badgeY = badgesY + 40;
  certificate.badges.forEach((badge, i) => {
    if (badgeX > 900) {
      badgeX = 100;
      badgeY += 50;
    }
    ctx.fillStyle = COLORS.amberLight;
    ctx.strokeStyle = COLORS.amber;
    ctx.lineWidth = 1;
    const badgeWidth = ctx.measureText(badge).width + 20;
    drawRoundedRect(ctx, badgeX, badgeY, badgeWidth, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.font = "12px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, badgeX + badgeWidth / 2, badgeY + 15);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    badgeX += badgeWidth + 10;
  });

  // QR code placeholder (bottom right)
  const qrSize = 120;
  const qrX = WIDTH - 80 - qrSize;
  const qrY = HEIGHT - 80 - qrSize;

  ctx.fillStyle = COLORS.chalk;
  ctx.fillRect(qrX, qrY, qrSize, qrSize);
  ctx.strokeStyle = COLORS.line;
  ctx.strokeRect(qrX, qrY, qrSize, qrSize);

  // QR pattern (simplified)
  ctx.fillStyle = COLORS.ink;
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      if ((x + y) % 2 === 0 || x === 0 || y === 0 || x === 7 || y === 7) {
        ctx.fillRect(qrX + 10 + x * 12, qrY + 10 + y * 12, 12, 12);
      }
    }
  }

  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = COLORS.inkSoft;
  ctx.textAlign = "center";
  ctx.fillText("VERIFY AT", qrX + qrSize / 2, qrY - 10);
  ctx.fillText("/verify/" + certificate.id, qrX + qrSize / 2, qrY - 25);

  // Footer disclaimer
  ctx.font = "11px ui-monospace, monospace";
  ctx.fillStyle = COLORS.lineDark;
  ctx.textAlign = "center";
  ctx.fillText(
    "Curriculum-completion certificate for a simulation game — not an accredited industry certification",
    WIDTH / 2,
    HEIGHT - 50
  );

  // Signature line
  ctx.strokeStyle = COLORS.lineDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(WIDTH - 300, HEIGHT - 100);
  ctx.lineTo(WIDTH - 80, HEIGHT - 100);
  ctx.stroke();

  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = COLORS.lineDark;
  ctx.textAlign = "right";
  ctx.fillText("THE NORTHSTAR SECURITY PROGRAM", WIDTH - 80, HEIGHT - 85);
  ctx.fillText("SIMULATION CURRICULUM", WIDTH - 80, HEIGHT - 70);

  return canvas;
}

export function generateCertificatePNG(certificate: Certificate): Buffer {
  const canvas = generateCertificateCanvas(certificate);
  return canvas.toBuffer("image/png");
}

export function generateCertificateSVG(certificate: Certificate): string {
  const canvas = generateCertificateCanvas(certificate);
  // Convert canvas to data URL (PNG)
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
  const COLORS_PRO = {
    bg: "#0b1215",
    panel: "#14242a",
    panelBorder: "#2d4147",
    text: "#e8e4d8",
    textMuted: "#7a8c8f",
    accent: "#c94d38",
    accentGold: "#d4a843",
    line: "#2d4147"
  };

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
    body { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: ${COLORS_PRO.bg}; color: ${COLORS_PRO.text}; min-height: 100vh; padding: 40px 20px; }
    .container { max-width: 1000px; width: 100%; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; flex-wrap: wrap; gap: 16px; }
    .logo { width: 80px; height: 80px; background: ${COLORS_PRO.accent}; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 32px; color: #fff3e8; border-radius: 4px; }
    h1 { font-family: 'Arial Narrow', sans-serif; font-size: 42px; font-weight: bold; letter-spacing: 1px; }
    .subtitle { color: ${COLORS_PRO.textMuted}; font-size: 14px; margin-top: 4px; }
    .clearance-badge { background: ${COLORS_PRO.accentGold}22; border: 2px solid ${COLORS_PRO.accentGold}; color: ${COLORS_PRO.accentGold}; padding: 12px 24px; border-radius: 4px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
    .panel { background: ${COLORS_PRO.panel}; border: 2px solid ${COLORS_PRO.panelBorder}; border-radius: 8px; padding: 24px; margin-bottom: 24px; }
    .panel-title { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_PRO.textMuted}; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
    .panel-title::before { content: ''; width: 4px; height: 16px; background: ${COLORS_PRO.accent}; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
    .stat { background: ${COLORS_PRO.bg}; border: 1px solid ${COLORS_PRO.line}; border-radius: 4px; padding: 20px; }
    .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_PRO.textMuted}; margin-bottom: 8px; }
    .stat-value { font-size: 28px; font-weight: bold; color: ${COLORS_PRO.accentGold}; }
    .progress-bar { height: 8px; background: ${COLORS_PRO.bg}; border-radius: 4px; overflow: hidden; margin-top: 12px; }
    .progress-fill { height: 100%; background: ${COLORS_PRO.accentGold}; border-radius: 4px; transition: width 0.3s ease; }
    .campaign-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
    .campaign-card { background: ${COLORS_PRO.bg}; border: 1px solid ${COLORS_PRO.line}; border-radius: 8px; padding: 20px; }
    .campaign-card.completed { border-color: ${COLORS_PRO.accentGold}; }
    .campaign-name { font-weight: bold; font-size: 16px; margin-bottom: 8px; }
    .campaign-card.completed .campaign-name { color: ${COLORS_PRO.accentGold}; }
    .campaign-levels { display: flex; gap: 4px; margin-bottom: 12px; }
    .level { width: 28px; height: 28px; border: 2px solid ${COLORS_PRO.line}; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; }
    .level.completed { background: ${COLORS_PRO.accentGold}; border-color: ${COLORS_PRO.accentGold}; color: ${COLORS_PRO.bg}; }
    .level.current { background: ${COLORS_PRO.accent}; border-color: ${COLORS_PRO.accent}; color: #fff3e8; }
    .level.locked { color: ${COLORS_PRO.textMuted}; }
    .campaign-mastery { display: flex; justify-content: space-between; font-size: 12px; color: ${COLORS_PRO.textMuted}; }
    .radar-container { text-align: center; margin-top: 16px; }
    .badges-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .badge { display: inline-flex; align-items: center; gap: 6px; background: ${COLORS_PRO.accentGold}22; border: 1px solid ${COLORS_PRO.accentGold}; color: ${COLORS_PRO.accentGold}; padding: 8px 14px; border-radius: 4px; font-size: 12px; }
    .badge::before { content: '⬢'; font-size: 10px; }
    .notes-list { max-height: 300px; overflow-y: auto; }
    .note-item { background: ${COLORS_PRO.bg}; border: 1px solid ${COLORS_PRO.line}; border-radius: 4px; padding: 12px 16px; margin-bottom: 8px; }
    .note-title { font-weight: bold; font-size: 13px; margin-bottom: 4px; }
    .note-meta { font-size: 11px; color: ${COLORS_PRO.textMuted}; }
    .note-score { color: ${COLORS_PRO.accentGold}; font-weight: bold; }
    .empty-state { color: ${COLORS_PRO.textMuted}; text-align: center; padding: 40px; font-size: 14px; }
    .streak-info { display: flex; gap: 32px; }
    .streak-item { text-align: center; }
    .streak-value { font-size: 36px; font-weight: bold; color: ${COLORS_PRO.accentGold}; }
    .streak-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_PRO.textMuted}; margin-top: 4px; }
    .next-clearance { margin-top: 16px; padding: 16px; background: ${COLORS_PRO.accentGold}11; border: 1px solid ${COLORS_PRO.accentGold}44; border-radius: 4px; }
    .next-clearance-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_PRO.textMuted}; margin-bottom: 4px; }
    .next-clearance-name { font-size: 18px; font-weight: bold; color: ${COLORS_PRO.accentGold}; }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <div>
        <div class="logo">AH</div>
        <h1 style="margin-top: 12px;">${profile.playerName.toUpperCase()}</h1>
        <div class="subtitle">NORTHSTAR SECURITY PROGRAM — OPERATIVE DOSSIER</div>
      </div>
      <div class="clearance-badge">${profile.clearanceLevel.replace("_", " ")}</div>
    </header>

    <div class="panel">
      <div class="panel-title">CORE METRICS</div>
      <div class="stats-grid">
        <div class="stat">
          <div class="stat-label">Experience Points</div>
          <div class="stat-value">${profile.xp.toLocaleString()}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Traps Dodged</div>
          <div class="stat-value">${profile.totalTrapsDodged}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Traps Triggered</div>
          <div class="stat-value">${profile.totalTrapsTriggered}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Fastest IR Response</div>
          <div class="stat-value">${profile.fastestIRResponse > 0 ? profile.fastestIRResponse + 's' : '—'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Review Accuracy</div>
          <div class="stat-value">${profile.reviewAccuracy}%</div>
        </div>
        <div class="stat">
          <div class="stat-label">Certificates</div>
          <div class="stat-value">${profile.certificates.length}</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">STREAKS</div>
      <div class="streak-info">
        <div class="streak-item">
          <div class="streak-value">${profile.streaks.current}</div>
          <div class="streak-label">Current Streak</div>
        </div>
        <div class="streak-item">
          <div class="streak-value">${profile.streaks.longest}</div>
          <div class="streak-label">Longest Streak</div>
        </div>
        ${profile.streaks.lastActiveDate ? `
        <div class="streak-item">
          <div class="streak-value" style="font-size: 14px;">${new Date(profile.streaks.lastActiveDate).toLocaleDateString()}</div>
          <div class="streak-label">Last Active</div>
        </div>
        ` : ''}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">CAMPAIGN PROGRESS</div>
      <div class="campaign-grid">
        ${Object.entries(profile.campaignProgress).map(([id, progress]) => `
          <div class="campaign-card ${progress.completedLevels.length > 0 ? 'completed' : ''}">
            <div class="campaign-name">${id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
            <div class="campaign-levels">
              ${[1, 2, 3, 4, 5].map(l => `
                <div class="level ${progress.completedLevels.includes(l) ? 'completed' : (progress.currentLevel === l ? 'current' : 'locked')}">
                  ${l}
                </div>
              `).join('')}
            </div>
            <div class="campaign-mastery">
              <span>Levels: ${progress.completedLevels.length}/5</span>
              <span>Mastery: ${Object.values(progress.masteryScores).reduce((a, b) => a + b, 0) / Math.max(Object.keys(progress.masteryScores).length, 1) | 0}%</span>
            </div>
          </div>
        `).join('')}
        ${Object.keys(profile.campaignProgress).length === 0 ? '<div class="empty-state">No campaign progress yet. Complete runs to unlock campaigns.</div>' : ''}
      </div>
    </div>

    ${nextClearance ? `
    <div class="panel">
      <div class="panel-title">NEXT CLEARANCE</div>
      <div class="next-clearance">
        <div class="next-clearance-label">Progress toward ${nextClearance.replace("_", " ")}</div>
        <div class="next-clearance-name">${nextClearance.replace("_", " ")}</div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${Math.min((profile.xp / 10000) * 100, 100)}%"></div>
        </div>
        <div style="margin-top: 8px; font-size: 12px; color: ${COLORS_PRO.textMuted};">${profile.xp.toLocaleString()} / 10,000 XP</div>
      </div>
    </div>
    ` : ''}

    <div class="panel">
      <div class="panel-title">SKILL MASTERY RADAR</div>
      <div class="radar-container">
        <canvas id="skill-radar" width="400" height="400" style="max-width: 100%; height: auto;"></canvas>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">BADGES EARNED</div>
      <div class="badges-grid">
        ${profile.badges.length > 0 ? profile.badges.map(b => `<span class="badge">${b}</span>`).join('') : '<div class="empty-state">No badges earned yet</div>'}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">FIELD MANUAL NOTES (${profile.fieldManualNotes.length})</div>
      <div class="notes-list">
        ${profile.fieldManualNotes.length > 0 ? profile.fieldManualNotes.map(note => `
          <div class="note-item">
            <div class="note-title">${note.title}</div>
            <div class="note-meta">
              <span>Lesson: ${note.lessonId}</span>
              <span style="margin-left: 16px;">${new Date(note.timestamp).toLocaleDateString()}</span>
              <span class="note-score" style="margin-left: 16px;">Quiz: ${note.quizScore}%</span>
            </div>
          </div>
        `).join('') : '<div class="empty-state">No field manual notes yet. Complete lessons to add entries.</div>'}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">CERTIFICATES (${profile.certificates.length})</div>
      <div class="notes-list">
        ${profile.certificates.length > 0 ? profile.certificates.map(certId => `
          <div class="note-item" style="display: flex; justify-content: space-between; align-items: center;">
            <span>${certId}</span>
            <a href="/verify/${certId}" style="color: ${COLORS_PRO.accentGold}; text-decoration: none; font-size: 12px;">Verify →</a>
          </div>
        `).join('') : '<div class="empty-state">No certificates earned yet</div>'}
      </div>
    </div>
  </div>

  <script>
    // Draw radar chart on canvas
    const skills = ${JSON.stringify(Object.entries(profile.campaignProgress).reduce((acc, [_, progress]) => {
      Object.entries(progress.masteryScores).forEach(([skill, score]) => {
        acc[skill] = Math.max(acc[skill] || 0, score);
      });
      return acc;
    }, {} as Record<string, number>))};
    const canvas = document.getElementById('skill-radar');
    const ctx = canvas.getContext('2d');
    const WIDTH = 400;
    const HEIGHT = 400;
    const CENTER_X = WIDTH / 2;
    const CENTER_Y = HEIGHT / 2;
    const RADIUS = 160;

    // Background
    ctx.fillStyle = '#0b1215';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const skillNames = Object.keys(skills);
    const numSkills = skillNames.length;

    if (numSkills > 0) {
      const angleStep = (Math.PI * 2) / numSkills;

      // Draw rings
      for (let i = 1; i <= 5; i++) {
        const ringRadius = (RADIUS / 5) * i;
        ctx.beginPath();
        ctx.arc(CENTER_X, CENTER_Y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = '#2d4147';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw axes
      skillNames.forEach((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(CENTER_X, CENTER_Y);
        ctx.lineTo(CENTER_X + Math.cos(angle) * RADIUS, CENTER_Y + Math.sin(angle) * RADIUS);
        ctx.strokeStyle = '#2d4147';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw skill polygon
      ctx.beginPath();
      skillNames.forEach((skill, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const value = skills[skill] / 100;
        const r = RADIUS * value;
        const x = CENTER_X + Math.cos(angle) * r;
        const y = CENTER_Y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();

      // Fill
      ctx.fillStyle = '#c94d3833';
      ctx.fill();

      // Stroke
      ctx.strokeStyle = '#c94d38';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Labels
      ctx.font = 'bold 12px ui-monospace, monospace';
      ctx.fillStyle = '#e8e4d8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      skillNames.forEach((skill, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const labelRadius = RADIUS + 25;
        const x = CENTER_X + Math.cos(angle) * labelRadius;
        const y = CENTER_Y + Math.sin(angle) * labelRadius;
        ctx.fillText(skill.toUpperCase(), x, y);
        ctx.font = '11px ui-monospace, monospace';
        ctx.fillStyle = '#7a8c8f';
        ctx.fillText(skills[skill] + '%', x, y + 18);
        ctx.font = 'bold 12px ui-monospace, monospace';
        ctx.fillStyle = '#e8e4d8';
      });
    } else {
      ctx.font = '14px ui-monospace, monospace';
      ctx.fillStyle = '#7a8c8f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No skill data yet', CENTER_X, CENTER_Y);
      ctx.fillText('Complete runs to unlock', CENTER_X, CENTER_Y + 24);
    }
  </script>
</body>
</html>`;
}

export function renderVerificationPage(verification: { verified: boolean; certificate: Certificate; verifiedAt: string }): string {
  const { certificate, verifiedAt } = verification;
  const COLORS_VER = {
    bg: "#0b1215",
    panel: "#14242a",
    panelBorder: "#2d4147",
    text: "#e8e4d8",
    textMuted: "#7a8c8f",
    accent: "#c94d38",
    accentGold: "#d4a843",
    line: "#2d4147"
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate Verification — ${certificate.id}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: ${COLORS_VER.bg}; color: ${COLORS_VER.text}; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px; }
    .container { max-width: 800px; width: 100%; }
    .panel { background: ${COLORS_VER.panel}; border: 2px solid ${COLORS_VER.panelBorder}; border-radius: 8px; padding: 40px; }
    .header { border-bottom: 2px solid ${COLORS_VER.line}; padding-bottom: 24px; margin-bottom: 24px; }
    .logo { width: 60px; height: 60px; background: ${COLORS_VER.accent}; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; font-size: 24px; color: #fff3e8; margin-bottom: 16px; }
    h1 { font-family: 'Arial Narrow', sans-serif; font-size: 36px; font-weight: bold; letter-spacing: 1px; }
    .subtitle { color: ${COLORS_VER.textMuted}; font-size: 13px; margin-top: 8px; }
    .status { display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 4px; font-weight: bold; font-size: 14px; margin-top: 16px; }
    .status.valid { background: rgba(201, 77, 56, 0.15); border: 1px solid ${COLORS_VER.accent}; color: ${COLORS_VER.accent}; }
    .status.invalid { background: rgba(196, 62, 62, 0.15); border: 1px solid #c43e3e; color: #c43e3e; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-top: 24px; }
    .field { background: ${COLORS_VER.bg}; border: 1px solid ${COLORS_VER.line}; border-radius: 4px; padding: 16px; }
    .field-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_VER.textMuted}; margin-bottom: 4px; }
    .field-value { font-size: 16px; font-weight: 500; }
    .verification-hash { font-family: ui-monospace, monospace; font-size: 12px; word-break: break-all; }
    .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid ${COLORS_VER.line}; text-align: center; color: ${COLORS_VER.textMuted}; font-size: 12px; }
    .verify-link { color: ${COLORS_VER.accentGold}; text-decoration: none; }
    .verify-link:hover { text-decoration: underline; }
    .campaigns, .badges { margin-top: 24px; }
    .campaigns h3, .badges h3 { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: ${COLORS_VER.textMuted}; margin-bottom: 12px; }
    .campaign-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid ${COLORS_VER.line}; }
    .campaign-item:last-child { border-bottom: none; }
    .badge { display: inline-block; background: ${COLORS_VER.accentGold}22; border: 1px solid ${COLORS_VER.accentGold}; color: ${COLORS_VER.accentGold}; padding: 6px 12px; border-radius: 4px; font-size: 12px; margin: 4px 8px 4px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="panel">
      <div class="header">
        <div class="logo">AH</div>
        <h1>OPERATIVE CERTIFIED</h1>
        <div class="subtitle">NORTHSTAR SECURITY PROGRAM — SIMULATION CURRICULUM</div>
        <div class="status ${certificate.flawlessRun ? 'valid' : 'valid'}">
          ${certificate.flawlessRun ? '⬡ DIRECTOR\'S CLEARANCE — FLAWLESS RUN ⬡' : 'VERIFIED'}
        </div>
      </div>

      <div class="grid">
        <div class="field">
          <div class="field-label">Certificate ID</div>
          <div class="field-value">${certificate.id}</div>
        </div>
        <div class="field">
          <div class="field-label">Operative</div>
          <div class="field-value">${certificate.playerName.toUpperCase()}</div>
        </div>
        <div class="field">
          <div class="field-label">Final Score</div>
          <div class="field-value">${certificate.finalScore}/100</div>
        </div>
        <div class="field">
          <div class="field-label">Clearance Level</div>
          <div class="field-value">${certificate.clearanceLevel.replace("_", " ")}</div>
        </div>
        <div class="field">
          <div class="field-label">Completed</div>
          <div class="field-value">${new Date(certificate.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
        </div>
        <div class="field">
          <div class="field-label">Verified</div>
          <div class="field-value">${new Date(verifiedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
        </div>
      </div>

      <div class="field" style="margin-top: 24px;">
        <div class="field-label">Verification Hash (SHA-256)</div>
        <div class="field-value verification-hash">${certificate.verificationHash}</div>
      </div>

      <div class="campaigns">
        <h3>Campaigns Completed</h3>
        ${certificate.campaigns.map(c => `
          <div class="campaign-item">
            <span>${c.name}</span>
            <span style="color: ${c.completed ? COLORS_VER.accentGold : COLORS_VER.textMuted};">
              ${c.completed ? '✓' : '✗'} ${c.score}%
            </span>
          </div>
        `).join('')}
      </div>

      <div class="badges">
        <h3>Badges Earned</h3>
        ${certificate.badges.length > 0 ? `
          <div>
            ${certificate.badges.map(b => `<span class="badge">${b}</span>`).join('')}
          </div>
        ` : '<p style="color: var(--text-muted);">No badges earned yet</p>'}
      </div>

      <div class="footer">
        <p>Curriculum-completion certificate for a simulation game — not an accredited industry certification</p>
        <p style="margin-top: 8px;">Verify at <a class="verify-link" href="/verify/${certificate.id}">/verify/${certificate.id}</a></p>
      </div>
    </div>
  </div>
</body>
</html>`;
}