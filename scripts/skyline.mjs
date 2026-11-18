/**
 * Extracts the skyline of the hero photo: for each column, the first row that
 * is no longer sky. The hero's ASCII halo grows outward from this contour.
 *
 *   node scripts/skyline.mjs [--overlay out.png]
 *
 * Writes src/assets/hero/skyline.json: { w, h, y: number[] } with y as a
 * fraction of image height, one entry per sampled column. Rerun whenever the
 * hero photo changes; the light photo shares the dark one's geometry.
 */
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const SRC = 'src/assets/hero/hero-dark.jpg';
const OUT = 'src/assets/hero/skyline.json';
const W = 800;
const EDGE = +(process.env.EDGE ?? 0.02);
const TEX = +(process.env.TEX ?? 0.02);

const img = sharp(SRC).resize({ width: W }).blur(1.2).removeAlpha().raw();
const { data, info } = await img.toBuffer({ resolveWithObject: true });
const H = info.height;
const L = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) L[i] = (data[i * 3] * 0.3 + data[i * 3 + 1] * 0.59 + data[i * 3 + 2] * 0.11) / 255;

// Local contrast (5x5 std): rock and snow are textured, sky is not.
const S = new Float32Array(W * H);
for (let y = 2; y < H - 2; y++)
  for (let x = 2; x < W - 2; x++) {
    let s = 0, s2 = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = L[(y + j) * W + x + i]; s += v; s2 += v * v; }
    const m = s / 25;
    S[y * W + x] = Math.sqrt(Math.max(0, s2 / 25 - m * m));
  }

const raw = [];
for (let x = 0; x < W; x++) {
  // The sky brightens fast toward the horizon but stays linear over a few
  // rows: a break from the linear extrapolation, or texture, is land.
  let run = 0, hit = H - 1;
  for (let y = 8; y < H; y++) {
    const pred = 2 * L[(y - 4) * W + x] - L[(y - 8) * W + x];
    const land = Math.abs(L[y * W + x] - pred) > EDGE || S[y * W + x] > TEX;
    if (land) { if (++run >= 2) { hit = y - 1; break; } }
    else run = 0;
  }
  raw.push(hit);
}
// Median of 7 removes single-column spikes without rounding the peak.
const med = raw.map((_, x) => {
  const win = raw.slice(Math.max(0, x - 3), x + 4).sort((a, b) => a - b);
  return win[win.length >> 1];
});

writeFileSync(OUT, JSON.stringify({ w: W, h: H, y: med.map((v) => +(v / H).toFixed(4)) }));
console.log(`skyline: ${W} columns → ${OUT}; peak at x=${med.indexOf(Math.min(...med))} y=${Math.min(...med)}/${H}`);

const i = process.argv.indexOf('--overlay');
if (i > 0) {
  const pts = med.map((y, x) => `${x},${y}`).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polyline points="${pts}" fill="none" stroke="#ff2d55" stroke-width="1.5"/></svg>`;
  await sharp(SRC).resize({ width: W }).composite([{ input: Buffer.from(svg) }]).png().toFile(process.argv[i + 1]);
}
