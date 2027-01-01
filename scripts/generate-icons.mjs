import { readFileSync, writeFileSync } from "node:fs";
import { loadImage, createCanvas } from "canvas";

const svg = readFileSync("public/icons/cyber-arcade-mark.svg", "utf8");
const image = await loadImage(Buffer.from(svg));
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, size, size);
  writeFileSync(`public/icons/icon-${size}x${size}.png`, canvas.toBuffer("image/png"));
}

console.log(`Generated ${sizes.length} Cyber Arcade icons.`);
