/**
 * Shared plumbing for the section canvases: noise, sizing, theme ink, and a
 * loop that only runs while the canvas is on screen.
 */

export const RAMP = ' .:-=+*#%@';
export const CW = 7;
export const CH = 11;
export const FONT = '10.5px "Geist Mono Variable", ui-monospace, monospace';

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function hash2(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export function vnoise(x: number, y: number) {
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

export function fbm(x: number, y: number) {
  let s = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < 5; i++) {
    s += a * vnoise(x * f, y * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s / 0.97;
}

export function sstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export interface Ink {
  ink: string;
  sig: string;
  light: boolean;
}

export interface Frame {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** ms since the loop started; 0 under reduced motion. */
  t: number;
  ink: Ink;
}

/**
 * Draws `draw` into `cv` at ~20fps while it is visible. Under reduced motion it
 * draws one still frame, and again on resize or theme change. `poke()` asks for
 * a redraw when the loop is not running (state changed under reduced motion).
 */
export function canvasLoop(cv: HTMLCanvasElement, draw: (f: Frame) => void) {
  const reduce = reduceMotion();
  const ctx = cv.getContext('2d');
  if (!ctx) return { poke() {} };
  let W = 0;
  let H = 0;
  let ink: Ink;
  let visible = false;
  let raf = 0;
  let t0 = 0;
  let n = 0;

  const readInk = () => {
    const cs = getComputedStyle(cv);
    ink = {
      ink: cs.getPropertyValue('--ink').trim(),
      sig: cs.getPropertyValue('--sig2').trim(),
      light: document.documentElement.dataset.theme === 'light',
    };
  };
  const size = () => {
    W = cv.clientWidth;
    H = cv.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const paint = (t: number) => {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.globalAlpha = 1;
    draw({ ctx, W, H, t, ink });
  };
  const frame = (now: number) => {
    if (!visible) return (raf = 0);
    if (n++ % 3 === 0) paint(now - t0);
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (reduce) return paint(0);
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  readInk();
  const go = () => {
    size();
    t0 = performance.now();
    new ResizeObserver(() => {
      size();
      if (reduce || !visible) paint(reduce ? 0 : performance.now() - t0);
    }).observe(cv);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    }).observe(cv);
    new MutationObserver(() => {
      readInk();
      paint(reduce ? 0 : performance.now() - t0);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  };
  document.fonts.load(FONT).then(go, go);

  return { poke: () => reduce && paint(0) };
}
