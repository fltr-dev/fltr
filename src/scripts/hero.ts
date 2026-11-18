/**
 * Hero: the photo stays clean; the ASCII lives in the sky and hugs the
 * mountain. Every sky cell knows its distance to the real skyline (extracted
 * from the photo by scripts/skyline.mjs), and that distance sets what it shows:
 * dense '#' against the ridge, dot blocks further out, nothing in open sky,
 * with a Bayer 4×4 threshold doing the dissolve.
 *
 * It moves on its own: the frontier breathes with slow noise and a ping
 * leaves the contour every few seconds. A sight follows the pointer (or
 * sweeps by itself on touch): in the sky it pulls more blocks out, over the
 * mountain it turns the photo into characters.
 */
import skyline from '../assets/hero/skyline.json';

const RAMP = ' .:-=+*#%@';
const HASH = RAMP.indexOf('#');
const DOTS = RAMP.length; // extra atlas column: a dot-matrix block
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CW = 7;
const CH = 11;
const FONT = '10.5px "Geist Mono Variable", ui-monospace, monospace';
const INTRO_MS = 1800;
const PING_MS = 5200;

type Theme = 'dark' | 'light';

// Ink rows: far dots · mid dots · ridge '#' · bright '#' · ping · sight-over-rock.
const INK: Record<Theme, string[]> = {
  dark: [
    'rgba(160,180,240,.34)',
    'rgba(186,202,250,.55)',
    'rgba(214,226,255,.74)',
    'rgba(240,245,255,.95)',
    'rgba(175,192,255,1)',
    'rgba(175,192,255,1)',
  ],
  light: [
    'rgba(30,48,110,.28)',
    'rgba(30,48,110,.46)',
    'rgba(20,34,90,.68)',
    'rgba(11,18,60,.9)',
    'rgba(42,68,240,1)',
    'rgba(42,68,240,1)',
  ],
};
const PING = 4;
const SIGHT = 5;

function hash2(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function sstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const pad4 = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0');

interface Field {
  W: number;
  H: number;
  cols: number;
  rows: number;
  reach: number;
  /** distance (px) from each sky cell to the mountain; -1 on the mountain */
  dist: Float32Array;
  /** halo strength by position: heavier on the peak's left flank */
  weight: Float32Array;
  /** glyph each mountain cell resolves to under the sight */
  rock: Uint8Array;
  peak: { x: number; y: number };
}

export function initHero(root: HTMLElement) {
  const cv = root.querySelector<HTMLCanvasElement>('[data-ascii]')!;
  const sight = root.querySelector<HTMLElement>('[data-sight]')!;
  const coord = root.querySelector<HTMLElement>('[data-coord]')!;
  const reticle = root.querySelector<HTMLElement>('[data-reticle]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  let F: Field | null = null;
  let atlas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let dpr = 1;
  let t0 = 0;
  let raf = 0;
  let frame = 0;
  let visible = true;
  let mouse: { x: number; y: number } | null = null;
  let lastCoord = 0;
  let buildId = 0;
  const cur = { x: 0, y: 0, a: 0, init: false };

  const activeImg = () => root.querySelector<HTMLImageElement>(`[data-photo="${theme()}"] img`);

  /** One row per ink, one column per RAMP glyph plus the dot block. */
  function buildAtlas(t: Theme) {
    const a = document.createElement('canvas');
    a.width = Math.ceil((DOTS + 1) * CW * dpr);
    a.height = Math.ceil(INK[t].length * CH * dpr);
    const c = a.getContext('2d')!;
    c.scale(dpr, dpr);
    c.font = FONT;
    c.textBaseline = 'top';
    INK[t].forEach((col, row) => {
      c.fillStyle = col;
      for (let g = 1; g < RAMP.length; g++) c.fillText(RAMP[g], g * CW, row * CH + 1);
      // 3×4 grid of 1px dots: tiled across cells it reads as a dot-matrix square.
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.fillRect(DOTS * CW + 1 + i * 2, row * CH + 2 + j * 2, 1, 1);
    });
    return a;
  }

  async function build() {
    const id = ++buildId;
    const img = activeImg();
    if (!img) return;
    if (!img.complete || !img.naturalWidth) {
      await new Promise((r) => img.addEventListener('load', r, { once: true }));
    }
    await img.decode().catch(() => {});
    if (id !== buildId) return;

    const W = root.clientWidth;
    const H = root.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);

    // Where CSS put the photo, in hero coordinates.
    const hr = root.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const ox = ir.left - hr.left;
    const oy = ir.top - hr.top;
    const dw = ir.width;
    const dh = ir.height;

    // Skyline in hero pixels, one sample per cell column.
    const cols = Math.ceil(W / CW);
    const rows = Math.ceil(H / CH);
    const sky = new Float32Array(cols);
    const n = skyline.y.length;
    let peak = { x: 0, y: Infinity };
    for (let c = 0; c < cols; c++) {
      const u = (c * CW + CW / 2 - ox) / dw;
      const s = Math.min(n - 1, Math.max(0, Math.round(u * (n - 1))));
      sky[c] = oy + skyline.y[s] * dh;
      if (sky[c] < peak.y) peak = { x: c * CW + CW / 2, y: sky[c] };
    }

    // The central peak's own flanks: walk out from the summit while the
    // skyline keeps falling, and stop where it climbs back up into the
    // background ranges. Only this stretch of contour grows a halo.
    const pc = Math.round((peak.x - CW / 2) / CW);
    const flank = (dir: 1 | -1) => {
      let c = pc;
      let low = sky[pc];
      while (c + dir >= 0 && c + dir < cols && sky[c + dir] > low - CH * 1.5) {
        c += dir;
        low = Math.max(low, sky[c]);
      }
      return c;
    };
    const cL = flank(-1);
    const cR = flank(1);

    // Distance from each sky cell to that contour: in column k the nearest
    // mountain point is the skyline, or the cell's own row once below it.
    const reach = Math.max(130, H * 0.2);
    const span = Math.ceil(reach / CW);
    const dist = new Float32Array(cols * rows);
    const weight = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const y = r * CH + CH / 2;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (y >= sky[c]) {
          dist[i] = -1;
          continue;
        }
        let best = Infinity;
        for (let k = Math.max(cL, c - span); k <= Math.min(cR, c + span); k++) {
          const dx = (k - c) * CW;
          const dy = Math.max(0, sky[k] - y);
          const d = dx * dx + dy * dy;
          if (d < best) best = d;
        }
        dist[i] = Math.sqrt(best);
        // Full strength on the left flank, lighter on the right.
        weight[i] = 0.6 + 0.4 * sstep(peak.x + W * 0.1, peak.x - W * 0.04, c * CW);
      }
    }

    // Rock glyphs for the sight, from the photo's luminance.
    const k = 0.5;
    const w = Math.ceil(W * k);
    const h = Math.ceil(H * k);
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const oc = off.getContext('2d', { willReadFrequently: true })!;
    oc.drawImage(img, ox * k, oy * k, dw * k, dh * k);
    const data = oc.getImageData(0, 0, w, h).data;
    const lt = theme() === 'light';
    const rock = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const q = (Math.min(h - 1, Math.floor((r * CH + CH / 2) * k)) * w + Math.min(w - 1, Math.floor((c * CW + CW / 2) * k))) * 4;
        const l = (data[q] * 0.3 + data[q + 1] * 0.59 + data[q + 2] * 0.11) / 255;
        const d = Math.min(1, (lt ? 1 - l : l) * 1.4);
        rock[r * cols + c] = Math.min(9, Math.floor(Math.pow(d, 0.8) * 11));
      }
    }

    ctx = cv.getContext('2d')!;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    atlas = buildAtlas(theme());
    F = { W, H, cols, rows, reach, dist, weight, rock, peak };
    reticle.style.translate = `${peak.x.toFixed(1)}px ${(peak.y + 8).toFixed(1)}px`;

    if (reduce) {
      cur.a = 0;
      draw(INTRO_MS * 3);
    } else if (!t0) {
      t0 = performance.now();
    }
  }

  function blit(gi: number, row: number, x: number, y: number) {
    const sw = CW * dpr;
    const sh = CH * dpr;
    ctx!.drawImage(atlas!, gi * sw, row * sh, sw, sh, x, y, CW, CH);
  }

  function draw(ms: number) {
    const f = F;
    if (!f || !ctx || !atlas) return;
    const { cols, rows, dist, weight, rock, reach } = f;
    // The halo grows out of the ridge on load.
    const grow = 0.08 + 0.92 * easeOut(Math.min(1, ms / INTRO_MS));
    const ts = ms * 0.00018;
    // Ping: a ring that leaves the contour and fades as it travels out.
    const pp = (((ms - INTRO_MS) % PING_MS) + PING_MS) % PING_MS / PING_MS;
    const pingD = !reduce && ms > INTRO_MS ? pp * reach * 1.15 : -999;
    const pingA = 1 - pp;
    const R = mouse ? 130 : 96;
    const act = cur.a;
    const flick = Math.floor(ms / 120);
    ctx.clearRect(0, 0, f.W, f.H);

    for (let r = 0; r < rows; r++) {
      const y = r * CH;
      // Presence is decided per 2×2 block, so the halo reads in chunks.
      const br = r >> 1;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = c * CW;
        const dx = x + CW / 2 - cur.x;
        const dy = y + CH / 2 - cur.y;
        const d2 = dx * dx + dy * dy;
        const near = act > 0.05 && d2 < R * R ? Math.pow(1 - Math.sqrt(d2) / R, 1.3) * act : 0;
        const d = dist[i];

        if (d < 0) {
          // Mountain: clean photo, except under the sight.
          if (near > 0.06 && rock[i] && ms > INTRO_MS * 0.6) {
            ctx.globalAlpha = Math.min(1, near * 1.2);
            blit(rock[i], SIGHT, x, y);
            ctx.globalAlpha = 1;
          }
          continue;
        }

        const bc = c >> 1;
        const b = (BAYER[(br & 3) * 4 + (bc & 3)] + 0.5) / 16;
        const fall = Math.exp(-d / (reach * 0.34 * grow));
        const breathe = reduce ? 0 : vnoise(bc * 0.18 + ts, br * 0.3 - ts * 0.7) - 0.5;
        // The ping only lights blocks inside the halo, so it reads as a pulse
        // through it rather than a second outline floating in open sky.
        const ring = pingD > 0 && fall > 0.12 ? Math.max(0, 1 - Math.abs(d - pingD) / 18) * pingA : 0;
        // The sight only thickens the halo; it never seeds blocks in open sky.
        let v = fall * weight[i] + breathe * 0.28 * fall + ring * 0.2 + near * 0.5 * Math.min(1, fall * 4);
        // Floor: open sky stays empty instead of filling with a faint dot grid.
        v = (v - 0.2) / 0.8;
        if (v <= b) continue;

        if (ring > 0.5) {
          blit(hash2(c + flick, r) < 0.8 ? HASH : 4 + ((hash2(c, r + flick) * 3) | 0), PING, x, y);
        } else if (v > 0.6) {
          blit(HASH, v > 0.82 ? 3 : 2, x, y);
        } else if (v > 0.32) {
          blit(DOTS, 1, x, y);
        } else {
          blit(DOTS, 0, x, y);
        }
      }
    }
  }

  function tick(t: number) {
    raf = 0;
    if (!visible || !F) return;
    let tx: number, ty: number, ta: number;
    if (mouse) {
      tx = mouse.x;
      ty = mouse.y;
      ta = 1;
    } else {
      // No pointer: the sight walks the ridge on its own.
      tx = F.peak.x + Math.sin(t * 0.00035) * F.W * 0.18;
      ty = F.peak.y + F.H * 0.2 + Math.cos(t * 0.00047) * F.H * 0.08;
      ta = 0.55;
    }
    if (!cur.init) {
      cur.x = tx;
      cur.y = ty;
      cur.init = true;
    }
    const e = mouse ? 0.22 : 0.05;
    cur.x += (tx - cur.x) * e;
    cur.y += (ty - cur.y) * e;
    cur.a += (ta - cur.a) * 0.08;
    sight.style.translate = `${cur.x.toFixed(1)}px ${cur.y.toFixed(1)}px`;
    sight.style.opacity = cur.a.toFixed(2);
    if (t - lastCoord > 90) {
      lastCoord = t;
      coord.textContent = `X ${pad4(cur.x)} · Y ${pad4(cur.y)}`;
    }
    // Glyphs at half rate: plenty for the motion, half the fill cost.
    if (frame++ % 2 === 0) draw(t - t0);
    start();
  }

  function start() {
    if (!reduce && !raf && visible) raf = requestAnimationFrame(tick);
  }

  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = root.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  root.addEventListener('pointerleave', () => (mouse = null));

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    start();
  }).observe(root);

  let rsT = 0;
  // Seeded with the current size so the observer's initial call is a no-op.
  let lastW = root.clientWidth;
  let lastH = root.clientHeight;
  new ResizeObserver(() => {
    if (root.clientWidth === lastW && root.clientHeight === lastH) return;
    lastW = root.clientWidth;
    lastH = root.clientHeight;
    clearTimeout(rsT);
    rsT = window.setTimeout(() => build().then(start), 160);
  }).observe(root);

  new MutationObserver(() => build().then(start)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  initHud(root, reduce);

  document.fonts.load(FONT).catch(() => {}).finally(() => build().then(start));
}

/** The delivery-cycle panel walks its four steps, holds on "done", restarts. */
function initHud(root: HTMLElement, reduce: boolean) {
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')];
  const bar = root.querySelector<HTMLElement>('[data-bar]');
  if (!steps.length || !bar) return;
  let hs = 2;
  const render = () => {
    steps.forEach((s, i) => {
      const state = i < hs ? 'done' : i === hs ? 'cur' : 'todo';
      s.dataset.state = state;
      s.querySelector('[data-status]')!.textContent = state === 'done' ? 'ok' : state === 'cur' ? 'em curso' : '—';
    });
    // clip, not width or scale: no layout work, and the hatch keeps its pitch.
    bar.style.clipPath = `inset(0 ${100 - (Math.min(hs, 4) / 4) * 100}% 0 0)`;
  };
  render();
  if (reduce) return;
  setInterval(() => {
    if (document.hidden) return;
    hs = (hs + 1) % 6;
    render();
  }, 1700);
}
