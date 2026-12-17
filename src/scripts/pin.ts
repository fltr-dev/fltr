/**
 * Scroll progress of a tall section whose child is `position: sticky`:
 * 0 when its top meets the viewport top, 1 when its bottom meets the viewport
 * bottom. `cb` runs once per frame while the section is near the viewport.
 */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function progress(el: Element) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - innerHeight));
}

export function onPin(el: Element, cb: (p: number) => void) {
  let near = false;
  let raf = 0;
  const run = () => {
    raf = 0;
    cb(progress(el));
  };
  const ask = () => near && !raf && (raf = requestAnimationFrame(run));
  new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    ask();
  }, { rootMargin: '50% 0px' }).observe(el);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  run();
}
