/**
 * Screenshots via headless Edge (playwright-core). The in-app browser pane does
 * not composite canvas layers, so visual evidence comes from here.
 *
 *   BASE=http://localhost:4322 npm run capture
 *
 * Writes .impeccable/review/<name>.png and prints console errors and overflow.
 * SECTIONS=1 also shoots the viewport at stops through every section; pinned
 * (scroll-driven) sections get three stops: entry, middle and end.
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = '.impeccable/review';
const SHOTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, mobile: true },
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });

for (const s of SHOTS) {
  const ctx = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    deviceScaleFactor: s.mobile ? 2 : 1,
    isMobile: Boolean(s.mobile),
    hasTouch: Boolean(s.mobile),
    colorScheme: 'dark',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2600);
  if (!s.mobile) await page.mouse.move(s.width * 0.55, s.height * 0.42);
  await page.waitForTimeout(800);

  const file = `${OUT}/${s.name}.png`;
  await page.screenshot({ path: file });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(`${s.name} → ${file}${overflow ? '  OVERFLOW-X' : ''}`);

  if (process.env.SECTIONS) {
    const stops = await page.$$eval('section.sec[id]', (els) =>
      els.flatMap((e) => {
        const top = e.getBoundingClientRect().top + scrollY;
        const span = e.offsetHeight - innerHeight;
        const pinned = e.classList.contains('pin');
        return pinned
          ? [0.02, 0.5, 0.98].map((f, i) => ({ id: `${e.id}-${i}`, y: top + span * f }))
          : [{ id: e.id, y: top - 40 }];
      }),
    );
    for (const st of stops) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), st.y);
      await page.waitForTimeout(1400);
      await page.screenshot({ path: `${OUT}/${s.name}-${st.id}.png` });
    }
    console.log(`  + ${stops.length} stops`);
  }
  if (errors.length) console.log('  ' + errors.join('\n  '));
  await ctx.close();
}

await browser.close();
