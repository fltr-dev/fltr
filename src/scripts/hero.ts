/**
 * Hero: the left of the photo redrawn as live ASCII that dissolves toward the
 * peak through a Bayer 4×4 dither; a sight follows the cursor (or sweeps by
 * itself on touch) and turns the clean photo into characters where it passes.
 *
 * Layers, bottom to top: <img> (the LCP element, placed by CSS) → mask canvas
 * (opaque cells behind the ASCII, drawn once per build) → ASCII canvas (glyphs,
 * blitted from a pre-rendered atlas every other frame).
 */

const RAMP = ' .:-=+*#%@';
const DENSE = '@%#*+=%#@';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const PEAK = [0.516, 0.207];
const CW = 7;
const CH = 11;
const FONT = '10.5px "Geist Mono Variable", ui-monospace, monospace';
const INTRO_MS = 2200;

type Theme = 'dark' | 'light';

// Six ink buckets: shadow → highlight, then the signal colour for "hot" cells.
const INK: Record<Theme, string[]> = {
  dark: [
    'rgba(200,212,235,.38)',
    'rgba(214,224,242,.26)',
    'rgba(222,230,245,.45)',
    'rgba(232,238,250,.66)',
    'rgba(244,247,252,.9)',
    'rgba(175,192,255,1)',
  ],
  light: [
    'rgba(40,52,92,.42)',
    'rgba(40,52,92,.2)',
    'rgba(40,52,92,.34)',
    'rgba(30,42,82,.55)',
    'rgba(20,30,70,.8)',
    'rgba(42,68,240,1)',
  ],
};
const CELL_BG: Record<Theme, string> = { dark: '#070A10', light: '#EEF1F6' };
const HOT = 5;

function hash2(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function sstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const pad4 = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0');

interface Grid {
  W: number;
  H: number;
  n: number;
  /** 0 empty · 1 ASCII zone · 3 photo zone (only drawn under the sight) */
  kind: Uint8Array;
  /** resolved glyph index into RAMP */
  fin: Uint8Array;
  lum: Float32Array;
  /** per-cell reveal delay, 0..1 of the intro */
  delay: Float32Array;
  x: Float32Array;
  y: Float32Array;
}

export function initHero(root: HTMLElement) {
  const maskCv = root.querySelector<HTMLCanvasElement>('[data-mask]')!;
  const cv = root.querySelector<HTMLCanvasElement>('[data-ascii]')!;
  const sight = root.querySelector<HTMLElement>('[data-sight]')!;
  const coord = root.querySelector<HTMLElement>('[data-coord]')!;
  const reticle = root.querySelector<HTMLElement>('[data-reticle]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  let grid: Grid | null = null;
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

  function sizeCanvas(c: HTMLCanvasElement, W: number, H: number) {
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    const x = c.getContext('2d')!;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return x;
  }

  /** One row per ink bucket, one column per RAMP glyph, at device resolution. */
  function buildAtlas(t: Theme) {
    const a = document.createElement('canvas');
    a.width = Math.ceil(RAMP.length * CW * dpr);
    a.height = Math.ceil(INK[t].length * CH * dpr);
    const c = a.getContext('2d')!;
    c.scale(dpr, dpr);
    c.font = FONT;
    c.textBaseline = 'top';
    INK[t].forEach((col, row) => {
      c.fillStyle = col;
      for (let g = 1; g < RAMP.length; g++) c.fillText(RAMP[g], g * CW, row * CH + 1);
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
    const t = theme();
    dpr = Math.min(2, window.devicePixelRatio || 1);

    // Where CSS put the photo, in hero coordinates.
    const hr = root.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const ox = ir.left - hr.left;
    const oy = ir.top - hr.top;
    const dw = ir.width;
    const dh = ir.height;

    // Sample the photo at 70% scale for density and the ASCII mask.
    const k = 0.7;
    const w = Math.ceil(W * k);
    const h = Math.ceil(H * k);
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const oc = off.getContext('2d', { willReadFrequently: true })!;
    oc.fillStyle = CELL_BG[t];
    oc.fillRect(0, 0, w, h);
    oc.drawImage(img, ox * k, oy * k, dw * k, dh * k);
    const data = oc.getImageData(0, 0, w, h).data;

    const cols = Math.ceil(W / CW);
    const rows = Math.ceil(H / CH);
    const n = cols * rows;
    const g: Grid = {
      W,
      H,
      n,
      kind: new Uint8Array(n),
      fin: new Uint8Array(n),
      lum: new Float32Array(n),
      delay: new Float32Array(n),
      x: new Float32Array(n),
      y: new Float32Array(n),
    };
    const narrow = W < 900;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const px = c * CW + CW / 2;
        const py = r * CH + CH / 2;
        g.x[i] = c * CW;
        g.y[i] = r * CH;
        const q = (Math.min(h - 1, Math.floor(py * k)) * w + Math.min(w - 1, Math.floor(px * k))) * 4;
        const l = (data[q] * 0.3 + data[q + 1] * 0.59 + data[q + 2] * 0.11) / 255;
        const d = Math.min(1, (t === 'light' ? 1 - l : l) * 1.15);
        if (d <= 0.12) continue;
        const b = (BAYER[(r & 3) * 4 + (c & 3)] + 0.5) / 16;
        // Wide: ASCII on the left, dithering out toward the peak. Narrow: ASCII
        // on top, dithering out toward the title.
        const ascii = narrow ? sstep(0.72, 0.42, py / H) > b : sstep(0.66, 0.36, px / W) > b;
        g.kind[i] = ascii ? 1 : 3;
        g.lum[i] = d;
        g.fin[i] = Math.min(9, Math.floor(Math.pow(d, 0.85) * 11));
        g.delay[i] = 0.05 + 0.55 * (px / W) + 0.3 * hash2(c + 911, r + 377);
      }
    }

    // Opaque backing under the ASCII cells, drawn once.
    const mc = sizeCanvas(maskCv, W, H);
    mc.fillStyle = CELL_BG[t];
    mc.beginPath();
    for (let i = 0; i < n; i++) if (g.kind[i] === 1) mc.rect(g.x[i], g.y[i], CW, CH);
    mc.fill();

    ctx = sizeCanvas(cv, W, H);
    atlas = buildAtlas(t);
    grid = g;
    reticle.style.translate = `${(ox + PEAK[0] * dw).toFixed(1)}px ${(oy + PEAK[1] * dh + 8).toFixed(1)}px`;

    if (reduce) {
      cur.a = 0;
      draw(Infinity);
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
    const g = grid;
    if (!g || !ctx || !atlas) return;
    const p = Math.min(1, ms / INTRO_MS);
    const band = ((ms * 0.00009) % 1.7) - 0.35;
    const R = mouse ? 130 : 96;
    const act = cur.a;
    ctx.clearRect(0, 0, g.W, g.H);

    for (let i = 0; i < g.n; i++) {
      const kd = g.kind[i];
      if (!kd) continue;
      const x = g.x[i];
      const y = g.y[i];
      const dx = x + CW / 2 - cur.x;
      const dy = y + CH / 2 - cur.y;
      const d2 = dx * dx + dy * dy;
      const near = act > 0.05 && d2 < R * R;

      if (kd === 3) {
        if (!near || p < 0.6 || !g.fin[i]) continue;
        const f = Math.pow(1 - Math.sqrt(d2) / R, 1.2) * act;
        if (f <= 0.04) continue;
        ctx.globalAlpha = Math.min(1, f * 1.1);
        blit(g.fin[i], HOT, x, y);
        ctx.globalAlpha = 1;
        continue;
      }

      let gi = g.fin[i];
      let b: number;
      if (p < g.delay[i]) {
        gi = RAMP.indexOf(DENSE[(Math.random() * DENSE.length) | 0]);
        b = 2;
      } else {
        const l = g.lum[i];
        b = l < 0.22 ? 1 : l < 0.45 ? 2 : l < 0.7 ? 3 : 4;
        const dd = (x / g.W) * 0.65 + (y / g.H) * 0.35;
        let hot = Math.abs(dd - band) < 0.018 || Math.random() < 0.003;
        if (near && Math.random() < (1 - Math.sqrt(d2) / R) * 0.9 * act) hot = true;
        if (hot) {
          gi = 3 + ((Math.random() * 7) | 0);
          b = HOT;
        }
        if (!gi) continue;
      }
      blit(gi, b, x, y);
    }
  }

  function tick(t: number) {
    raf = 0;
    if (!visible || !grid) return;
    let tx: number, ty: number, ta: number;
    if (mouse) {
      tx = mouse.x;
      ty = mouse.y;
      ta = 1;
    } else {
      // No pointer: the sight sweeps the ridge on its own.
      tx = grid.W * 0.6 + Math.sin(t * 0.00035) * grid.W * 0.16;
      ty = grid.H * 0.42 + Math.cos(t * 0.00047) * grid.H * 0.07;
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
    // Glyphs at half rate: plenty for flicker, half the fill cost.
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
