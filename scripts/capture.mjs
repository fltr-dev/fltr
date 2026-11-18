/**
 * Screenshots via headless Edge (playwright-core). The in-app browser pane does
 * not composite canvas layers, so visual evidence comes from here.
 *
 *   BASE=http://localhost:4322 npm run capture
 *
 * Writes .impeccable/review/<name>.png and prints console errors and overflow.
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = '.impeccable/review';
const SHOTS = [
  { name: 'desktop', width: 1440, height: 900, path: '/' },
  { name: 'mobile', width: 390, height: 844, path: '/', mobile: true },
  { name: 'desktop-light', width: 1440, height: 900, path: '/light' },
  { name: 'mobile-light', width: 390, height: 844, path: '/light', mobile: true },
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });

for (const s of SHOTS) {
  const ctx = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    deviceScaleFactor: 2,
    isMobile: Boolean(s.mobile),
    hasTouch: Boolean(s.mobile),
    colorScheme: 'dark',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(BASE + s.path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Let the title blur-in and the ASCII intro (2.2s) resolve.
  await page.waitForTimeout(3200);
  if (!s.mobile) await page.mouse.move(s.width * 0.62, s.height * 0.4);
  await page.waitForTimeout(600);

  const file = `${OUT}/${s.name}.png`;
  try {
    await page.screenshot({ path: file });
  } catch (e) {
    console.log(`${s.name} → FAILED: ${e.message.split('\n')[0]}`);
    await ctx.close();
    continue;
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(`${s.name} → ${file}${overflow ? '  OVERFLOW-X' : ''}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);

  // SECTIONS=1: one shot per section, each scrolled into view so its reveal and canvas run.
  if (process.env.SECTIONS) {
    for (const id of await page.$$eval('section.sec[id]', (els) => els.map((e) => e.id))) {
      const el = page.locator(`#${id}`);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1600);
      try {
        await el.screenshot({ path: `${OUT}/${s.name}-${id}.png`, scale: 'css' });
      } catch (e) {
        console.log(`  ${id} → FAILED: ${e.message.split('\n')[0]}`);
      }
    }
    console.log(`  + sections${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
  }
  await ctx.close();
}

await browser.close();
