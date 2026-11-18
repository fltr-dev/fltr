/**
 * Derives the light (V6) hero photo from the dark one, so both share one
 * mountain and the skyline in skyline.json fits both.
 *
 * Above the skyline: a pale paper sky. Below: the dark photo's luminance mapped
 * from slate rock to white snow, then hazed toward the paper colour.
 *
 *   node scripts/hero-light.mjs [out.jpg]   (default src/assets/hero/hero-light.jpg)
 */
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const SRC = 'src/assets/hero/hero-dark.jpg';
const OUT = process.argv[2] ?? 'src/assets/hero/hero-light.jpg';
const sky = JSON.parse(readFileSync('src/assets/hero/skyline.json', 'utf8'));
// The skyline is stepped (median-filtered rows); soften it with a small Gaussian
// so the blend edge follows the ridge instead of a staircase.
const SIG = 2;
const smooth = sky.y.map((_, i) => {
  let a = 0;
  let w = 0;
  for (let k = -3 * SIG; k <= 3 * SIG; k++) {
    const j = Math.min(sky.y.length - 1, Math.max(0, i + k));
    const g = Math.exp(-(k * k) / (2 * SIG * SIG));
    a += sky.y[j] * g;
    w += g;
  }
  return a / w;
});
const skyAt = (x) => {
  const u = (x / W) * (smooth.length - 1);
  const i = Math.floor(u);
  return smooth[i] + (smooth[Math.min(i + 1, smooth.length - 1)] - smooth[i]) * (u - i);
};

const { data, info } = await sharp(SRC).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;
const out = Buffer.alloc(W * H * 3);

const mix = (a, b, t) => a + (b - a) * t;
const TOP = [214, 221, 234]; // sky at the top edge
const HOR = [236, 239, 245]; // sky at the horizon
const ROCK = [92, 104, 130];
const SNOW = [250, 251, 253];
const PAPER = [238, 241, 246];
const EDGE = 7; // px of soft blend across the skyline

for (let x = 0; x < W; x++) {
  const sy = skyAt(x) * H;
  for (let y = 0; y < H; y++) {
    const i = (y * W + x) * C;
    const L = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
    const n = Math.min(1, Math.pow(L / 0.62, 0.85));
    const haze = 0.18 + 0.32 * Math.max(0, (y - sy) / (H - sy)) ** 1.6;
    const tSky = Math.min(1, y / Math.max(1, sy));
    const land = Math.max(0, Math.min(1, (y - sy + EDGE) / (2 * EDGE)));
    const o = (y * W + x) * 3;
    for (let k = 0; k < 3; k++) {
      const s = mix(TOP[k], HOR[k], tSky);
      const m = mix(mix(ROCK[k], SNOW[k], n), PAPER[k], haze);
      out[o + k] = Math.round(mix(s, m, land));
    }
  }
}

await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 86, mozjpeg: true }).toFile(OUT);
console.log(OUT);
