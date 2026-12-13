import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/github-latest.json', import.meta.url), 'utf8'));
const apiPath = '/repos/cronos-test/cronos-test-lazarus/releases/latest';
const apiUrl = `https://api.github.com${apiPath}`;
const shots = resolve(process.cwd(), '.superpowers/sdd/2026-12-13-distinct-motion-designs/browser/final');
const storageKey = 'cronos-cz-demo-downloads-v1';
const variants = ['quiet', 'portal', 'signal'];

async function githubFixture(page, body = fixture, status = 200) {
  await page.route(apiUrl, (route) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }));
}

async function ready(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#hero-title')).toHaveText('LAZARUS');
  await expect(page.locator('#hero-title')).toHaveCSS('opacity', '1');
}

test.beforeEach(async ({ page }) => {
  await githubFixture(page);
  await mkdir(shots, { recursive: true });
});

for (const mode of variants) {
  test(`${mode}: complete desktop and mobile composition`, async ({ page }) => {
    for (const [label, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844], ['narrow', 320, 740]]) {
      await page.setViewportSize({ width, height });
      await ready(page, `/?motion=${mode}`);
      const result = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        const header = document.querySelector('.site-header').getBoundingClientRect();
        const switcher = document.querySelector('.preview-switcher').getBoundingClientRect();
        const hero = document.querySelector('.hero').getBoundingClientRect();
        const facts = document.querySelector('.hero__facts').getBoundingClientRect();
        return {
          pageWidth: document.documentElement.scrollWidth,
          viewport: innerWidth,
          font: getComputedStyle(h1).fontFamily,
          h1Bounds: { left: h1.getBoundingClientRect().left, right: h1.getBoundingClientRect().right, opacity: getComputedStyle(h1).opacity },
          headerTop: header.top,
          switcherBottom: switcher.bottom,
          factsBottom: facts.bottom,
          heroBottom: hero.bottom,
          imageWidth: document.querySelector('.hero__scene').naturalWidth,
          fontLoaded: [...document.fonts].some((font) => font.family === 'Michroma' && font.status === 'loaded'),
          forbiddenCopy: /Kimi|tokenů|tokeny|\bAI\b|LOKALIZACE \/ DLC/i.test(document.body.innerText),
          heroContainsKubinx: document.querySelector('.hero').textContent.includes('Kubinx'),
        };
      });
      expect(result.pageWidth).toBeLessThanOrEqual(result.viewport);
      expect(result.font).toContain('Michroma');
      expect(result.h1Bounds.left).toBeGreaterThanOrEqual(0);
      expect(result.h1Bounds.right).toBeLessThanOrEqual(width);
      expect(result.h1Bounds.opacity).toBe('1');
      expect(result.headerTop).toBeGreaterThanOrEqual(result.switcherBottom);
      expect(result.factsBottom).toBeLessThanOrEqual(result.heroBottom + 1);
      expect(result.imageWidth).toBe(1024);
      expect(result.fontLoaded).toBe(true);
      expect(result.forbiddenCopy).toBe(false);
      expect(result.heroContainsKubinx).toBe(false);
      await expect(page.locator('.hero-fact')).toHaveCount(3);
      await expect(page.locator('.hero-fact strong')).toHaveText(['239', '672', '1 902']);
      await expect(page.locator('.download-counter__value')).toHaveText('137');
      await expect(page.locator('.download-counter')).toContainText('stažení z GitHubu');
      await page.getByRole('link', { name: 'Instalace', exact: true }).first().click();
      await expect(page.locator('#instalace')).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${shots}/${mode}-${label}.png` });
    }
  });

  test(`${mode}: actual Framer Motion entrance and settled reduced-motion state`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/?motion=${mode}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#hero-title', { state: 'attached' });
    const moving = await page.locator('#hero-title').evaluate((title) => title.getAnimations().map((animation) => animation.playState));
    expect(moving.length).toBeGreaterThan(0);
    await expect.poll(async () => page.locator('#hero-title').evaluate((title) => (
      title.getAnimations().filter((animation) => ['running', 'pending'].includes(animation.playState)).length
    ))).toBe(0);
    await page.screenshot({ path: `${shots}/${mode}-animated-settled.png` });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page, `/?motion=${mode}`);
    const reduced = await page.locator('#hero-title').evaluate((title) => ({
      opacity: getComputedStyle(title).opacity,
      transform: getComputedStyle(title).transform,
      clip: getComputedStyle(title).clipPath,
    }));
    expect(reduced.opacity).toBe('1');
    expect(reduced.transform).toBe('none');
    await expect(page.locator('.download-link')).toBeVisible();
    await page.screenshot({ path: `${shots}/${mode}-reduced-motion.png` });
  });
}

test('selected quiet heading fits its content box at the reported desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1494, height: 940 });
  await ready(page, '/?demo=1&motion=quiet');
  const overflow = await page.locator('h1').evaluate((title) => {
    const range = document.createRange();
    range.selectNodeContents(title);
    return range.getBoundingClientRect().right - document.querySelector('.hero__title-mask').getBoundingClientRect().right;
  });
  expect(overflow).toBeLessThanOrEqual(1);
});

test('selected quiet layout survives 447px and zoomed narrow view without clipped text or padding collision', async ({ page }) => {
  for (const width of [447, 223]) {
    await page.setViewportSize({ width, height: 792 });
    await ready(page, '/?motion=quiet&demo=1');
    const metrics = await page.evaluate(() => {
      const title = document.querySelector('h1');
      const range = document.createRange();
      range.selectNodeContents(title);
      const textBounds = range.getBoundingClientRect();
      const mask = document.querySelector('.hero__title-mask').getBoundingClientRect();
      const copy = document.querySelector('.hero__copy').getBoundingClientRect();
      const facts = document.querySelector('.hero__facts').getBoundingClientRect();
      return { textRight: textBounds.right, maskRight: mask.right, copyBottom: copy.bottom, factsTop: facts.top, flow: getComputedStyle(document.querySelector('.hero')).display };
    });
    expect(metrics.flow).toBe('block');
    expect(metrics.textRight).toBeLessThanOrEqual(metrics.maskRight + 1);
    expect(metrics.copyBottom).toBeLessThanOrEqual(metrics.factsTop + 1);
    await page.screenshot({ path: `${shots}/quiet-zoom-${width}.png`, fullPage: true });
  }
});

test('variants have truly distinct settled layouts and a replayable motion', async ({ page }) => {
  const layouts = [];
  for (const [mode, position] of [['quiet', 0], ['portal', 1], ['signal', 2]]) {
    await ready(page, `/?motion=${mode}&demo=1`);
    await expect(page.locator('#hero-title')).toHaveCSS('opacity', '1');
    if (position > 0) {
      await page.locator('.preview-switcher__buttons button').nth(position).click();
      await expect.poll(async () => page.locator('#hero-title').evaluate((title) => title.getAnimations().filter((animation) => ['running', 'pending'].includes(animation.playState)).length)).toBe(0);
    }
    layouts.push(await page.evaluate(() => {
      const copy = document.querySelector('.hero__copy').getBoundingClientRect();
      return { mode: document.querySelector('.hero').className, center: Math.round(copy.left + copy.width / 2), width: Math.round(copy.width), alignment: getComputedStyle(document.querySelector('.hero__copy')).textAlign, sceneClip: getComputedStyle(document.querySelector('.hero__scene')).clipPath };
    }));
    const counterBefore = await page.locator('.download-counter__value').textContent();
    await page.getByRole('button', { name: 'Přehrát animaci znovu' }).click();
    if (mode !== 'signal') {
      await expect.poll(async () => page.locator('#hero-title').evaluate((title) => title.getAnimations().filter((animation) => ['running', 'pending'].includes(animation.playState)).length)).toBeGreaterThan(0);
    }
    await expect.poll(async () => page.locator('#hero-title').evaluate((title) => title.getAnimations().filter((animation) => ['running', 'pending'].includes(animation.playState)).length)).toBe(0);
    await expect(page.locator('.download-counter__value')).toHaveText(counterBefore);
  }
  expect(layouts[1].alignment).toBe('center');
  expect(Math.abs(layouts[1].center - 720)).toBeLessThan(12);
  expect(Math.abs(layouts[0].center - layouts[1].center)).toBeGreaterThan(150);
  expect(layouts[2].center).toBeGreaterThan(720);
  expect(layouts[2].sceneClip).not.toBe('none');
  await page.screenshot({ path: `${shots}/signal-distinct-replayed.png` });
});

test('denied browser storage leaves the page and download usable without a fake zero', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Denied', 'SecurityError'); } }));
  await ready(page, '/?demo=1');
  await expect(page.locator('.download-counter__unavailable')).toContainText('Lokální počet stažení nelze');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  expect((await download).suggestedFilename()).toBe('Cronos-Windows_P.pak');
  await expect(page.locator('.download-counter__unavailable')).toContainText('Lokální počet stažení nelze');
  await expect(page.locator('body')).not.toContainText('NaN');
});

test('GitHub accepts only the configured asset count without credentials', async ({ page }) => {
  await page.route(apiUrl, async (route) => {
    expect(route.request().headers().authorization).toBeUndefined();
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture) });
  });
  await ready(page, '/');
  await expect(page.locator('.download-counter__value')).toHaveText('137');
  await expect(page.locator('.download-counter')).not.toContainText('9881');
});

for (const [name, body, status] of [
  ['404', { message: 'Not Found' }, 404],
  ['malformed', { assets: [{ name: 'other-file.txt', download_count: 9999 }] }, 200],
]) {
  test(`GitHub ${name} produces an unavailable state, never a fabricated zero`, async ({ page }) => {
    await githubFixture(page, body, status);
    await ready(page, '/');
    await expect(page.locator('.download-counter__unavailable')).toContainText('Statistika stažení je dočasně nedostupná.');
    await expect(page.locator('.download-counter__value')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('9999');
  });
}

test('demo downloads the real PAK and persists exactly one local count', async ({ page }) => {
  await ready(page, '/?demo=1');
  await expect(page.locator('.download-counter--local')).toContainText('Stažení v tomto prohlížeči');
  const pakResponse = page.waitForResponse((response) => response.url().endsWith('/downloads/Cronos-Windows_P.pak') && response.ok());
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  const downloaded = await downloadEvent;
  expect(downloaded.suggestedFilename()).toBe('Cronos-Windows_P.pak');
  expect((await pakResponse).status()).toBe(200);
  await downloaded.path();
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe('1');
  await ready(page, '/?demo=1');
  await expect(page.locator('.download-counter__value')).toHaveText('1');
});

test('replay cannot reset an in-flight download or create a second transfer', async ({ page }) => {
  let releaseFetch;
  const gate = new Promise((resolve) => { releaseFetch = resolve; });
  let requests = 0;
  await page.route('**/downloads/Cronos-Windows_P.pak', async (route) => {
    requests += 1;
    await gate;
    await route.continue();
  });
  await ready(page, '/?demo=1&motion=quiet');
  const requested = page.waitForRequest('**/downloads/Cronos-Windows_P.pak');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  await requested;
  const link = page.locator('.download-link');
  await expect(link).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', { name: 'Přehrát animaci znovu' }).click();
  await expect(link).toHaveAttribute('aria-disabled', 'true');
  await link.click({ force: true });
  expect(requests).toBe(1);
  const downloaded = page.waitForEvent('download');
  releaseFetch();
  expect((await downloaded).suggestedFilename()).toBe('Cronos-Windows_P.pak');
  await expect.poll(async () => page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe('1');
  await expect(link).toContainText('Stáhnout češtinu');
  await expect(link).toHaveAttribute('aria-disabled', 'false');
});

test('a failed local download leaves counter untouched and reports failure', async ({ page }) => {
  await page.route('**/downloads/Cronos-Windows_P.pak', (route) => route.fulfill({ status: 404 }));
  await ready(page, '/?demo=1');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  await expect(page.locator('.download-error')).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBeNull();
  await expect(page.locator('.download-counter__value')).toHaveText('0');
});

test('junk local storage resets safely without claiming prior downloads', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'unexpected junk'), storageKey);
  await ready(page, '/?demo=1');
  await expect(page.locator('.download-counter__value')).toHaveText('0');
  expect(await page.evaluate(() => document.body.innerText.includes('NaN'))).toBe(false);
});

test('all local assets work beneath a GitHub project subpath', async ({ page }) => {
  const requests = [];
  page.on('response', (response) => requests.push({ url: response.url(), status: response.status() }));
  await page.route('http://127.0.0.1:4173/cronos-project/**', async (route) => {
    const relative = new URL(route.request().url()).pathname.replace('/cronos-project/', '');
    const response = await route.fetch({ url: `http://127.0.0.1:4173/${relative}` });
    return route.fulfill({ response });
  });
  await ready(page, '/cronos-project/?motion=quiet');
  const paths = requests.map((entry) => new URL(entry.url).pathname);
  for (const asset of ['media/lazarus-rift.webp', 'fonts.css', 'fonts/Michroma/Michroma-Regular-LatinExt.woff2']) {
    expect(paths).toContain(`/cronos-project/${asset}`);
  }
  await ready(page, '/cronos-project/?demo=1');
  await expect(page.locator('.download-link')).toHaveAttribute('href', 'http://127.0.0.1:4173/cronos-project/downloads/Cronos-Windows_P.pak');
  const pakStatus = await page.locator('.download-link').evaluate(async (link) => (await fetch(link.href, { method: 'HEAD' })).status);
  expect(pakStatus).toBe(200);
  expect(requests.filter((entry) => entry.status >= 400 && !entry.url.includes('favicon'))).toEqual([]);
  expect(requests.map((entry) => new URL(entry.url).pathname)).toContain('/cronos-project/downloads/Cronos-Windows_P.pak');
});
