import { writeFileSync, mkdirSync } from "node:fs";

mkdirSync("public/assets/art", { recursive: true });

const DEFS = `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9F4FF"/><stop offset="1" stop-color="#EAE6FF"/></linearGradient>
    <linearGradient id="mint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9FFF3"/><stop offset="1" stop-color="#D6EEFF"/></linearGradient>
    <linearGradient id="sunny" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFF3FF"/><stop offset="1" stop-color="#FFF3D6"/></linearGradient>
    <linearGradient id="lavender" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFE4FF"/><stop offset="1" stop-color="#D8F4FF"/></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#28216B"/><stop offset="1" stop-color="#483296"/></linearGradient>
    <linearGradient id="platformTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7E6BE8"/><stop offset="1" stop-color="#5A48C7"/></linearGradient>
    <linearGradient id="platformSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43339F"/><stop offset="1" stop-color="#2B2073"/></linearGradient>
    <linearGradient id="teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4CF3DB"/><stop offset="1" stop-color="#0EC2B8"/></linearGradient>
    <linearGradient id="coral" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF98AE"/><stop offset="1" stop-color="#FF4E77"/></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE486"/><stop offset="1" stop-color="#FFB52B"/></linearGradient>
    <linearGradient id="violet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A98BFF"/><stop offset="1" stop-color="#7B5AE8"/></linearGradient>
    <linearGradient id="villain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9264D9"/><stop offset="1" stop-color="#6434A8"/></linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35E7D0"/><stop offset="1" stop-color="#16A6CE"/></linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E8EEFF"/></linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#1E1659" flood-opacity="0.22"/></filter>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#1E1659" flood-opacity="0.16"/></filter>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#5B4CC0" opacity="0.09"/></pattern>
  </defs>`;

function bg(grad, w, h, clouds = true) {
  return `<rect width="${w}" height="${h}" fill="url(#${grad})"/><rect width="${w}" height="${h}" fill="url(#dots)"/>
    <circle cx="${w * 0.82}" cy="${h * 0.2}" r="${h * 0.3}" fill="#FFFFFF" opacity="0.30"/>
    <circle cx="${w * 0.16}" cy="${h * 0.82}" r="${h * 0.26}" fill="#FFFFFF" opacity="0.24"/>
    ${clouds ? `<g fill="#FFFFFF" opacity="0.65"><ellipse cx="${w * 0.14}" cy="${h * 0.16}" rx="56" ry="20"/><ellipse cx="${w * 0.19}" cy="${h * 0.14}" rx="38" ry="24"/><ellipse cx="${w * 0.86}" cy="${h * 0.78}" rx="62" ry="18"/><ellipse cx="${w * 0.8}" cy="${h * 0.76}" rx="36" ry="22"/></g>` : ""}`;
}

function sparkles(points) {
  return points.map(([x, y, s = 1, c = "#FFC13B"]) =>
    `<path d="M${x} ${y - 12 * s}h${6 * s}v-${6 * s}h${6 * s}v${6 * s}h${6 * s}v${6 * s}h-${6 * s}v${6 * s}h-${6 * s}v-${6 * s}h-${6 * s}z" fill="${c}" opacity="0.9"/>`
  ).join("");
}

function platform(cx, cy, rx, ry, depth = 34) {
  return `<g filter="url(#shadow)">
    <path d="M${cx - rx} ${cy} L${cx} ${cy + ry} L${cx} ${cy + ry + depth} L${cx - rx} ${cy + depth} Z" fill="url(#platformSide)"/>
    <path d="M${cx + rx} ${cy} L${cx} ${cy + ry} L${cx} ${cy + ry + depth} L${cx + rx} ${cy + depth} Z" fill="#35278B"/>
    <path d="M${cx} ${cy - ry} L${cx + rx} ${cy} L${cx} ${cy + ry} L${cx - rx} ${cy} Z" fill="url(#platformTop)" stroke="#B4A6FF" stroke-width="3"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.62}" ry="${ry * 0.62}" fill="#A694FF" opacity="0.25"/>
  </g>`;
}

function shieldBadge(x, y, scale = 1, color = "url(#teal)") {
  return `<g transform="translate(${x} ${y}) scale(${scale})" filter="url(#softShadow)">
    <path d="M0 -38 C-20 -28 -38 -22 -38 -22 V-4 C-38 16 -20 31 0 40 C20 31 38 16 38 -4 V-22 S20 -28 0 -38 Z" fill="${color}" stroke="#F2FFFC" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-16 -2 l10 11 l20 -23" fill="none" stroke="#12365C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function hero(x, y, scale = 1, { shield = true, wave = false } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" filter="url(#softShadow)">
    <ellipse cx="0" cy="84" rx="48" ry="12" fill="#1E1659" opacity="0.22"/>
    <!-- legs -->
    <rect x="-24" y="34" width="18" height="44" rx="9" fill="#2B2278"/>
    <rect x="6" y="34" width="18" height="44" rx="9" fill="#2B2278"/>
    <rect x="-28" y="66" width="28" height="16" rx="8" fill="#FF4E77"/>
    <rect x="2" y="66" width="28" height="16" rx="8" fill="#FF4E77"/>
    <!-- body -->
    <path d="M-34 -6 C-34 -24 -20 -32 0 -32 C20 -32 34 -24 34 -6 L30 44 H-30 Z" fill="url(#coral)"/>
    <rect x="-24" y="2" width="48" height="28" rx="12" fill="url(#teal)"/>
    <path d="M-10 6 h20 v18 h-20 z" fill="#1D1659" opacity="0.22"/>
    <path d="M-2 9 l-8 11 h7 l-4 10 l12 -14 h-7 z" fill="#FFE486"/>
    <!-- arms -->
    <path d="M-32 -4 C-46 2 -50 22 -44 34" fill="none" stroke="#FF4E77" stroke-width="15" stroke-linecap="round"/>
    ${wave ? `<path d="M32 -4 C48 -14 58 -32 56 -46" fill="none" stroke="#FF4E77" stroke-width="15" stroke-linecap="round"/><circle cx="56" cy="-48" r="10" fill="#FFE0C2"/>` : `<path d="M32 -4 C46 0 50 14 46 26" fill="none" stroke="#FF4E77" stroke-width="15" stroke-linecap="round"/><circle cx="46" cy="28" r="10" fill="#FFE0C2"/>`}
    <!-- head -->
    <circle cx="0" cy="-56" r="35" fill="url(#paper)" stroke="#D8DFFF" stroke-width="3"/>
    <path d="M-35 -56 C-35 -78 -20 -92 0 -92 C20 -92 35 -78 35 -56 Z" fill="#2B2278"/>
    <rect x="-27" y="-66" width="54" height="28" rx="14" fill="#1B1654"/>
    <rect x="-23" y="-62" width="46" height="20" rx="10" fill="url(#screen)"/>
    <circle cx="-9" cy="-52" r="4" fill="#12365C"/><circle cx="9" cy="-52" r="4" fill="#12365C"/>
    <path d="M-7 -44 q7 5 14 0" fill="none" stroke="#12365C" stroke-width="3" stroke-linecap="round"/>
    <!-- antenna -->
    <line x1="0" y1="-92" x2="0" y2="-106" stroke="#2B2278" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-110" r="8" fill="url(#gold)"/>
    ${shield ? shieldBadge(-62, 6, 0.62) : ""}
  </g>`;
}

function bot(x, y, scale = 1, tilt = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale})" filter="url(#softShadow)">
    <ellipse cx="0" cy="58" rx="38" ry="10" fill="#1E1659" opacity="0.18"/>
    <path d="M-30 -12 l-10 -20 l16 8 z M30 -12 l10 -20 l-16 8 z" fill="#6434A8"/>
    <rect x="-34" y="-24" width="68" height="64" rx="26" fill="url(#villain)"/>
    <rect x="-26" y="-12" width="52" height="30" rx="14" fill="#2C1B5C"/>
    <path d="M-16 -6 l10 6 M16 -6 l-10 6" stroke="#FFE486" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-10" cy="4" r="4" fill="#FF6B8A"/><circle cx="10" cy="4" r="4" fill="#FF6B8A"/>
    <path d="M-10 28 q10 -8 20 0" fill="none" stroke="#2C1B5C" stroke-width="4" stroke-linecap="round"/>
    <rect x="-18" y="40" width="12" height="14" rx="5" fill="#3E2377"/><rect x="6" y="40" width="12" height="14" rx="5" fill="#3E2377"/>
  </g>`;
}

function robotFriend(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" filter="url(#softShadow)">
    <circle cx="0" cy="0" r="30" fill="url(#paper)" stroke="#B6F3EA" stroke-width="4"/>
    <rect x="-20" y="-12" width="40" height="22" rx="11" fill="#1B1654"/>
    <circle cx="-8" cy="-1" r="4" fill="#4CF3DB"/><circle cx="8" cy="-1" r="4" fill="#4CF3DB"/>
    <path d="M-7 10 q7 5 14 0" fill="none" stroke="#4CF3DB" stroke-width="3" stroke-linecap="round"/>
    <line x1="0" y1="-30" x2="0" y2="-42" stroke="#1B1654" stroke-width="4" stroke-linecap="round"/>
    <circle cx="0" cy="-46" r="6" fill="url(#gold)"/>
    <path d="M-30 6 l-14 -8 M30 6 l14 -8" stroke="#1B1654" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

function wrap(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>\n`;
}

// 1. Hero illustration (open left side for headline)
{
  const body = bg("sky", 960, 560, true) + `
    <circle cx="690" cy="290" r="210" fill="#4CF3DB" opacity="0.16"/>
    <circle cx="760" cy="210" r="120" fill="#FF98AE" opacity="0.14"/>
    ${sparkles([[360, 120, 1.1], [870, 120, 1], [560, 90, 0.8, "#4CF3DB"], [860, 420, 0.9, "#FF4E77"], [420, 430, 0.8]])}
    ${platform(650, 390, 240, 100, 42)}
    <g opacity="0.5" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="10 12" fill="none"><path d="M470 330 C520 270 680 250 820 310"/></g>
    ${robotFriend(472, 252, 0.9)}
    ${hero(640, 268, 1.25, { shield: true, wave: true })}
    ${bot(835, 340, 0.82, 18)}
    ${bot(875, 412, 0.62, -22)}
    ${shieldBadge(320, 230, 0.72)}
    <g transform="translate(372 352)" filter="url(#softShadow)"><rect x="-30" y="-30" width="60" height="60" rx="18" fill="url(#gold)"/><path d="M-12 0 l9 9 l18 -20" fill="none" stroke="#5A3B00" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g transform="translate(788 152)" filter="url(#softShadow)"><rect x="-28" y="-28" width="56" height="56" rx="16" fill="url(#paper)"/><rect x="-13" y="-2" width="26" height="22" rx="6" fill="url(#gold)"/><path d="M-8 -2 v-8 a8 8 0 0 1 16 0 v8" fill="none" stroke="#5A3B00" stroke-width="5"/></g>
  `;
  writeFileSync("public/assets/art/hero-arcade.svg", wrap(960, 560, body));
}

// 2. Agent Heist card
{
  const rooms = [
    { x: 260, y: 210, c: "#8DE9D4" },
    { x: 540, y: 210, c: "#FFD48A" },
    { x: 260, y: 330, c: "#A8B8FF" },
    { x: 540, y: 330, c: "#FFB3C6" }
  ];
  const roomShapes = rooms.map(r =>
    `<path d="M${r.x} ${r.y - 52} L${r.x + 112} ${r.y} L${r.x} ${r.y + 52} L${r.x - 112} ${r.y} Z" fill="${r.c}" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
     <path d="M${r.x - 112} ${r.y} L${r.x} ${r.y + 52} L${r.x} ${r.y + 64} L${r.x - 112} ${r.y + 12} Z" fill="#4A3AA8" opacity="0.55"/>
     <path d="M${r.x + 112} ${r.y} L${r.x} ${r.y + 52} L${r.x} ${r.y + 64} L${r.x + 112} ${r.y + 12} Z" fill="#35277F" opacity="0.55"/>`
  ).join("");
  const body = bg("mint", 800, 500, false) + `
    <circle cx="400" cy="270" r="215" fill="#FFFFFF" opacity="0.35"/>
    ${sparkles([[110, 100, 0.9], [690, 110, 0.8, "#4CF3DB"], [710, 390, 0.8]])}
    ${platform(400, 300, 320, 140, 40)}
    <g>${roomShapes}</g>
    <path d="M400 262 v68" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="10 8" opacity="0.8"/>
    <path d="M260 210 C320 180 430 180 540 210 C600 230 560 310 480 320 C420 330 340 320 260 330" fill="none" stroke="#FF4E77" stroke-width="5" stroke-dasharray="9 10" stroke-linecap="round"/>
    <g transform="translate(268 210)" filter="url(#softShadow)"><circle r="20" fill="#FF4E77" stroke="#FFFFFF" stroke-width="4"/><text x="0" y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="24" fill="#FFF">!</text></g>
    <g transform="translate(540 210)" filter="url(#softShadow)"><circle r="20" fill="#FF4E77" stroke="#FFFFFF" stroke-width="4"/><text x="0" y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="24" fill="#FFF">!</text></g>
    <g transform="translate(400 292) scale(0.62)">${hero(0, 0, 1, { shield: false })}</g>
    <g transform="translate(650 150)" filter="url(#softShadow)"><rect x="-30" y="-22" width="60" height="44" rx="10" fill="url(#paper)"/><path d="M-28 -20 L0 4 L28 -20" fill="none" stroke="#5A48C7" stroke-width="4"/><circle cx="0" cy="-10" r="7" fill="#FF4E77"/></g>
    <g transform="translate(130 350)" filter="url(#softShadow)"><rect x="-24" y="-24" width="48" height="48" rx="14" fill="url(#gold)"/><rect x="-11" y="-2" width="22" height="18" rx="5" fill="#5A3B00"/><path d="M-7 -2 v-7 a7 7 0 0 1 14 0 v7" fill="none" stroke="#5A3B00" stroke-width="4"/></g>
  `;
  writeFileSync("public/assets/art/card-agent-heist.svg", wrap(800, 500, body));
}

// 3. Phish Detective card
{
  const body = bg("mint", 800, 500, true) + `
    <circle cx="400" cy="265" r="195" fill="#FFFFFF" opacity="0.35"/>
    ${sparkles([[120, 120, 0.9], [680, 100, 1, "#FF4E77"], [640, 400, 0.8]])}
    ${platform(400, 380, 280, 100, 32)}
    ${bot(640, 312, 0.85, -12)}
    ${hero(250, 260, 0.95, { shield: false })}
    <!-- Giant suspicious email -->
    <g transform="translate(460 245) rotate(-6)" filter="url(#shadow)">
      <rect x="-105" y="-72" width="210" height="144" rx="22" fill="url(#paper)" stroke="#E0E6FF" stroke-width="4"/>
      <path d="M-98 -65 L0 8 L98 -65" fill="none" stroke="#5A48C7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="78" cy="-52" r="22" fill="url(#coral)"/>
      <text x="78" y="-44" text-anchor="middle" font-family="Arial" font-weight="900" font-size="24" fill="#FFF">!</text>
      <rect x="-76" y="34" width="96" height="12" rx="6" fill="#C6D0FF"/>
      <rect x="-76" y="54" width="64" height="10" rx="5" fill="#DCE3FF"/>
    </g>
    <!-- Magnifying glass -->
    <g transform="translate(360 235)" filter="url(#softShadow)">
      <line x1="-42" y1="42" x2="-92" y2="92" stroke="#2B2278" stroke-width="16" stroke-linecap="round"/>
      <circle r="56" fill="#D9F9FF" fill-opacity="0.65" stroke="#2B2278" stroke-width="12"/>
      <path d="M-22 -30 a36 36 0 0 1 30 -12" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
    </g>
    ${shieldBadge(145, 160, 0.58)}
  `;
  writeFileSync("public/assets/art/card-phish-detective.svg", wrap(800, 500, body));
}

// 4. Firewall Castle card
{
  const towers = [210, 320, 430, 540].map((x, i) => {
    const h = i === 1 || i === 2 ? 150 : 120;
    return `<g>
      <rect x="${x - 34}" y="${350 - h}" width="68" height="${h}" rx="12" fill="url(#paper)" stroke="#D5DEFF" stroke-width="3"/>
      <rect x="${x - 42}" y="${350 - h - 22}" width="84" height="30" rx="10" fill="url(#coral)"/>
      <rect x="${x - 12}" y="${350 - h - 18}" width="24" height="18" rx="4" fill="#2B2278"/>
      <path d="M${x} ${350 - h - 22} v-32 l28 10 l-28 10" fill="url(#gold)"/>
    </g>`;
  }).join("");
  const body = bg("sunny", 800, 500, true) + `
    ${sparkles([[110, 110, 0.9], [690, 90, 0.8], [600, 420, 0.8, "#FF4E77"]])}
    ${platform(350, 375, 270, 90, 30)}
    <rect x="165" y="305" width="420" height="75" rx="14" fill="#E6ECFF" stroke="#D5DEFF" stroke-width="3"/>
    ${towers}
    <!-- Glowing firewall dome -->
    <path d="M120 355 C120 165 580 165 580 355 Z" fill="url(#teal)" fill-opacity="0.26" stroke="#22D8C8" stroke-width="6" stroke-dasharray="16 10"/>
    ${shieldBadge(350, 175, 0.85)}
    ${bot(665, 340, 0.8, 12)}
    ${bot(725, 385, 0.6, -14)}
    <g transform="translate(640 150)" filter="url(#softShadow)"><circle r="24" fill="url(#gold)"/><path d="M0 -12 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 z" fill="#7A4E00"/></g>
  `;
  writeFileSync("public/assets/art/card-firewall-castle.svg", wrap(800, 500, body));
}

// 5. Packet Path card
{
  const body = bg("lavender", 800, 500, true) + `
    ${sparkles([[110, 120, 0.8], [690, 110, 1], [660, 410, 0.8, "#FF4E77"]])}
    <!-- Safe highway -->
    <path d="M60 400 C190 390 230 230 360 235 C470 240 520 200 720 165" fill="none" stroke="#3D2C9A" stroke-width="70" stroke-linecap="round" opacity="0.18"/>
    <path d="M60 390 C190 380 230 220 360 225 C470 230 520 190 720 155" fill="none" stroke="url(#teal)" stroke-width="52" stroke-linecap="round"/>
    <path d="M60 390 C190 380 230 220 360 225 C470 230 520 190 720 155" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="16 18" stroke-linecap="round" opacity="0.8"/>
    <!-- Risky fork -->
    <path d="M360 225 C450 260 500 370 700 390" fill="none" stroke="#FF4E77" stroke-width="34" stroke-linecap="round" opacity="0.55"/>
    <path d="M360 225 C450 260 500 370 700 390" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="12 16" opacity="0.65"/>
    <!-- Nodes -->
    <g filter="url(#softShadow)">
      <circle cx="190" cy="338" r="26" fill="url(#gold)" stroke="#FFFFFF" stroke-width="5"/>
      <circle cx="520" cy="204" r="28" fill="url(#paper)" stroke="#FFFFFF" stroke-width="5"/>
      <circle cx="690" cy="380" r="24" fill="url(#coral)" stroke="#FFFFFF" stroke-width="5"/>
      <text x="690" y="390" text-anchor="middle" font-family="Arial" font-weight="900" font-size="28" fill="#FFF">!</text>
    </g>
    ${shieldBadge(520, 204, 0.52)}
    <!-- Cute packet robot -->
    <g transform="translate(360 222) rotate(-8)" filter="url(#shadow)">
      <rect x="-48" y="-42" width="96" height="76" rx="22" fill="url(#paper)" stroke="#C8D2FF" stroke-width="4"/>
      <rect x="-34" y="-26" width="68" height="34" rx="13" fill="#2B2278"/>
      <circle cx="-14" cy="-9" r="6" fill="#4CF3DB"/><circle cx="14" cy="-9" r="6" fill="#4CF3DB"/>
      <path d="M-10 4 q10 7 20 0" fill="none" stroke="#4CF3DB" stroke-width="3" stroke-linecap="round"/>
      <circle cx="-26" cy="44" r="13" fill="#2B2278"/><circle cx="26" cy="44" r="13" fill="#2B2278"/>
      <circle cx="-26" cy="44" r="5" fill="#FFE486"/><circle cx="26" cy="44" r="5" fill="#FFE486"/>
    </g>
    <g transform="translate(715 140)" filter="url(#softShadow)"><rect x="-28" y="-28" width="56" height="56" rx="16" fill="url(#paper)"/><path d="M-10 6 l8 8 l16 -20" fill="none" stroke="#0EC2B8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
  `;
  writeFileSync("public/assets/art/card-packet-path.svg", wrap(800, 500, body));
}

// 6. SOC Night Shift card
{
  const monitors = [
    { x: 230, y: 250, fill: "#2B2278", accent: "#4CF3DB" },
    { x: 400, y: 230, fill: "#2B2278", accent: "#FFE486" },
    { x: 570, y: 250, fill: "#2B2278", accent: "#FF98AE" }
  ].map(({ x, y, fill, accent }) => `
    <g transform="translate(${x} ${y})" filter="url(#softShadow)">
      <rect x="-75" y="-55" width="150" height="105" rx="14" fill="#E9EEFF" stroke="#C5D0FF" stroke-width="4"/>
      <rect x="-64" y="-44" width="128" height="82" rx="8" fill="${fill}"/>
      <rect x="-52" y="-30" width="70" height="10" rx="5" fill="${accent}" opacity="0.85"/>
      <rect x="-52" y="-10" width="98" height="8" rx="4" fill="#7E6BE8" opacity="0.7"/>
      <rect x="-52" y="8" width="52" height="8" rx="4" fill="${accent}" opacity="0.6"/>
      <circle cx="38" cy="22" r="12" fill="${accent}" opacity="0.9"/>
    </g>`).join("");
  const body = bg("night", 800, 500, false) + `
    <circle cx="400" cy="240" r="220" fill="#6F5CD8" opacity="0.25"/>
    ${sparkles([[110, 90, 0.8], [700, 90, 1], [660, 160, 0.7, "#4CF3DB"], [140, 180, 0.6]])}
    <!-- window with moon -->
    <rect x="54" y="60" width="150" height="120" rx="18" fill="#1D1752" stroke="#6F5CD8" stroke-width="4"/>
    <circle cx="140" cy="108" r="26" fill="#FFE486"/>
    <circle cx="152" cy="100" r="22" fill="#1D1752"/>
    ${monitors}
    <!-- desk -->
    <path d="M120 340 L680 340 L720 405 L80 405 Z" fill="url(#platformTop)" stroke="#B4A6FF" stroke-width="4"/>
    <path d="M80 405 L720 405 L720 430 L80 430 Z" fill="#35278B"/>
    <!-- analyst -->
    <g transform="translate(400 330) scale(0.78)">${hero(0, 0, 1, { shield: false })}</g>
    <g transform="translate(570 355)" filter="url(#softShadow)"><path d="M-14 -14 h28 v28 a14 14 0 0 1 -28 0 z" fill="url(#paper)"/><path d="M14 -8 q16 0 14 14 q-2 10 -14 8" fill="none" stroke="#E9EEFF" stroke-width="5"/><path d="M-6 -26 q-4 -10 2 -18 M6 -26 q-4 -10 2 -18" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.6" stroke-linecap="round"/></g>
    ${shieldBadge(110, 330, 0.52)}
  `;
  writeFileSync("public/assets/art/card-soc-night-shift.svg", wrap(800, 500, body));
}

// 7. Certificate seal
{
  const body = `
    <circle cx="70" cy="70" r="66" fill="#F4F5F7" stroke="#C8CCD3" stroke-width="2"/>
    <circle cx="70" cy="70" r="56" fill="none" stroke="#1B1450" stroke-width="2" stroke-dasharray="3 5"/>
    <circle cx="70" cy="70" r="46" fill="#1B1450"/>
    <path d="M70 40 C58 46 46 49 46 49 V62 C46 75 58 85 70 91 C82 85 94 75 94 62 V49 S82 46 70 40 Z" fill="url(#teal)" stroke="#E6FFF9" stroke-width="3" stroke-linejoin="round"/>
    <rect x="56" y="55" width="28" height="20" rx="5" fill="#1B1450"/>
    <path d="M73 57 l-9 11 h6 l-3 8 l11 -13 h-6 z" fill="url(#gold)"/>
    <rect x="53" y="76" width="34" height="8" rx="4" fill="#0F1044"/>
    <circle cx="61" cy="74" r="4" fill="url(#coral)"/>
    <circle cx="78" cy="80" r="3" fill="url(#gold)"/>
    <circle cx="85" cy="80" r="3" fill="#FF4E77"/>
    <text x="70" y="120" text-anchor="middle" font-family="Arial,sans-serif" font-size="8" font-weight="700" letter-spacing="2" fill="#1B1450">VERIFIED</text>
  `;
  writeFileSync("public/assets/art/certificate-seal.svg", wrap(140, 136, body));
}

console.log("Generated vector art in public/assets/art/");
