// Icon generation script using canvas
// Run: node scripts/generate-icons.mjs
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, '../public/icons');

mkdirSync(iconsDir, { recursive: true });

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const s = size / 512; // scale factor

  // Background rounded rect
  const radius = 80 * s;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fillStyle = '#009865';
  ctx.fill();

  // Decorative circles
  ctx.beginPath();
  ctx.arc(430 * s, 80 * s, 80 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 122, 80, 0.5)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(80 * s, 430 * s, 60 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 122, 80, 0.4)';
  ctx.fill();

  // Mosque body
  ctx.fillStyle = 'white';
  const bodyX = 156 * s, bodyY = 280 * s;
  const bodyW = 200 * s, bodyH = 140 * s;
  ctx.beginPath();
  ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 8 * s);
  ctx.fill();

  // Main dome
  ctx.beginPath();
  ctx.ellipse(256 * s, 280 * s, 80 * s, 60 * s, 0, Math.PI, 0);
  ctx.fill();

  // Door
  ctx.fillStyle = '#009865';
  ctx.beginPath();
  ctx.roundRect(226 * s, 330 * s, 60 * s, 90 * s, 30 * s);
  ctx.fill();

  // Left minaret
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.roundRect(140 * s, 240 * s, 24 * s, 140 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.ellipse(152 * s, 240 * s, 12 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(152 * s, 200 * s);
  ctx.lineTo(140 * s, 240 * s);
  ctx.lineTo(164 * s, 240 * s);
  ctx.closePath();
  ctx.fill();

  // Right minaret
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.roundRect(348 * s, 240 * s, 24 * s, 140 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.ellipse(360 * s, 240 * s, 12 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(360 * s, 200 * s);
  ctx.lineTo(348 * s, 240 * s);
  ctx.lineTo(372 * s, 240 * s);
  ctx.closePath();
  ctx.fill();

  // Crescent moon
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.arc(256 * s, 115 * s, 28 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#009865';
  ctx.beginPath();
  ctx.arc(268 * s, 110 * s, 22 * s, 0, Math.PI * 2);
  ctx.fill();

  // Star
  ctx.fillStyle = '#fed700';
  const starX = 300 * s, starY = 100 * s, starR = 12 * s;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const x = starX + starR * Math.cos(angle);
    const y = starY + starR * Math.sin(angle);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Base line
  ctx.fillStyle = 'rgba(254, 215, 0, 0.6)';
  ctx.beginPath();
  ctx.roundRect(120 * s, 416 * s, 272 * s, 8 * s, 4 * s);
  ctx.fill();

  return canvas;
}

sizes.forEach(size => {
  const canvas = drawIcon(size);
  const buffer = canvas.toBuffer('image/png');
  const filename = join(iconsDir, `icon-${size}x${size}.png`);
  writeFileSync(filename, buffer);
  console.log(`Generated: ${filename}`);
});

console.log('All icons generated!');
