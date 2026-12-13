import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/github-latest.json', import.meta.url), 'utf8'));
const apiUrl = 'https://api.github.com/repos/cronos-test/cronos-test-lazarus/releases/latest';
const shots = resolve(process.cwd(), '.superpowers/sdd/2026-12-13-distinct-motion-designs/browser/static-final');
const storageKey = 'cronos-cz-demo-downloads-v1';

async function githubFixture(page, body = fixture, status = 200) {
  await page.route(apiUrl, (route) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }));
}

async function ready(page, url = '/') {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#hero-title')).toHaveText('LAZARUS');
  if (!url.includes('demo=1')) {
    await expect(page.locator('.download-counter__value')).toHaveText('137');
  }
}

test.beforeEach(async ({ page }) => {
  await githubFixture(page);
  await mkdir(shots, { recursive: true });
});

test('public site is static, wide, free of preview controls and review note at every relevant width', async ({ page }) => {
  for (const width of [1494, 1440, 447, 390, 320, 223]) {
    await page.setViewportSize({ width, height: 940 });
    await ready(page);
    const result = await page.evaluate(() => {
      const title = document.querySelector('h1');
      const range = document.createRange();
      range.selectNodeContents(title);
      const copy = document.querySelector('.hero__copy').getBoundingClientRect();
      const details = document.querySelector('.hero__details').getBoundingClientRect();
      const facts = document.querySelector('.hero__facts').getBoundingClientRect();
      return {
        viewport: innerWidth,
        pageWidth: document.documentElement.scrollWidth,
        hasPreview: Boolean(document.querySelector('.preview-switcher')),
        copyWidth: copy.width,
        copyBottom: copy.bottom,
        detailsWidth: details.width,
        factsTop: facts.top,
        inlineOverflow: range.getBoundingClientRect().right - document.querySelector('.hero__title-mask').getBoundingClientRect().right,
        paddingTop: Number.parseFloat(getComputedStyle(document.querySelector('.hero__copy')).paddingTop),
        animations: document.getAnimations().length,
        imageWidth: document.querySelector('.hero__scene').naturalWidth,
        fontLoaded: [...document.fonts].some((font) => font.family === 'Michroma' && font.status === 'loaded'),
        forbiddenReviewNote: document.body.innerText.includes('Ilustrativní filmové pozadí'),
        forbiddenName: document.body.innerText.includes('New Dawn'),
        heroContainsKubinx: document.querySelector('.hero').textContent.includes('Kubinx'),
      };
    });
    expect(result.hasPreview).toBe(false);
    expect(result.pageWidth).toBeLessThanOrEqual(result.viewport);
    expect(result.copyWidth).toBeGreaterThanOrEqual(result.viewport - 1);
    if (width >= 950) {
      expect(result.detailsWidth).toBeGreaterThan(width * 0.75);
      expect(result.paddingTop).toBeLessThanOrEqual(120);
    } else {
      expect(result.copyBottom).toBeLessThanOrEqual(result.factsTop + 1);
    }
    expect(result.inlineOverflow).toBeLessThanOrEqual(1);
    expect(result.animations).toBe(0);
    expect(result.imageWidth).toBe(1024);
    expect(result.fontLoaded).toBe(true);
    expect(result.forbiddenReviewNote).toBe(false);
    expect(result.forbiddenName).toBe(false);
    expect(result.heroContainsKubinx).toBe(false);
    await expect(page.locator('.hero-fact strong')).toHaveText(['239', '672', '1 902']);
    await page.screenshot({ path: `${shots}/static-${width}.png`, fullPage: true });
  }
});

test('reduced motion and normal presentation are both immediately readable with no animations', async ({ page }) => {
  await ready(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  await expect(page.locator('.download-link')).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.screenshot({ path: `${shots}/static-reduced-motion.png` });
});

test('download URL and total counter stay in public GitHub mode without credentials', async ({ page }) => {
  await page.route(apiUrl, async (route) => {
    expect(route.request().headers().authorization).toBeUndefined();
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture) });
  });
  await ready(page);
  await expect(page.locator('.download-counter')).toContainText('stažení z GitHubu');
  await expect(page.locator('.download-counter')).not.toContainText('9881');
  await expect(page.locator('.download-link')).toHaveAttribute('href', 'https://github.com/cronos-test/cronos-test-lazarus/releases/latest/download/Cronos-Windows_P.pak');
});

for (const [name, body, status] of [
  ['404', { message: 'Not Found' }, 404],
  ['malformed', { assets: [{ name: 'other-file.txt', download_count: 9999 }] }, 200],
]) {
  test(`GitHub ${name} produces an unavailable state, never a fabricated zero`, async ({ page }) => {
    await githubFixture(page, body, status);
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('.download-counter__unavailable')).toContainText('Statistika stažení je dočasně nedostupná.');
    await expect(page.locator('.download-counter__value')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('9999');
  });
}

test('demo downloads the PAK and persists exactly one local count without changing public semantics', async ({ page }) => {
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

test('a busy download cannot start a duplicate transfer', async ({ page }) => {
  let releaseFetch;
  const gate = new Promise((resolve) => { releaseFetch = resolve; });
  let requests = 0;
  await page.route('**/downloads/Cronos-Windows_P.pak', async (route) => {
    requests += 1;
    await gate;
    await route.continue();
  });
  await ready(page, '/?demo=1');
  const requested = page.waitForRequest('**/downloads/Cronos-Windows_P.pak');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  await requested;
  const link = page.locator('.download-link');
  await expect(link).toHaveAttribute('aria-disabled', 'true');
  await link.click({ force: true });
  expect(requests).toBe(1);
  const downloaded = page.waitForEvent('download');
  releaseFetch();
  await downloaded;
  await expect.poll(async () => page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe('1');
  await expect(link).toContainText('Stáhnout češtinu');
  await expect(link).toHaveAttribute('aria-disabled', 'false');
});

test('denied browser storage leaves the page and download usable without a fake zero', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Denied', 'SecurityError'); } }));
  await page.goto('/?demo=1', { waitUntil: 'networkidle' });
  await expect(page.locator('.download-counter__unavailable')).toContainText('Lokální počet stažení nelze');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Stáhnout češtinu' }).click();
  expect((await download).suggestedFilename()).toBe('Cronos-Windows_P.pak');
  await expect(page.locator('.download-counter__unavailable')).toContainText('Lokální počet stažení nelze');
  await expect(page.locator('body')).not.toContainText('NaN');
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

test('all local assets and the actual package work beneath a GitHub project subpath', async ({ page }) => {
  const requests = [];
  page.on('response', (response) => requests.push({ url: response.url(), status: response.status() }));
  await page.route('http://127.0.0.1:4173/cronos-project/**', async (route) => {
    const relative = new URL(route.request().url()).pathname.replace('/cronos-project/', '');
    const response = await route.fetch({ url: `http://127.0.0.1:4173/${relative}` });
    return route.fulfill({ response });
  });
  await ready(page, '/cronos-project/?demo=1');
  const paths = requests.map((entry) => new URL(entry.url).pathname);
  for (const asset of ['media/lazarus-rift.webp', 'fonts.css', 'fonts/Michroma/Michroma-Regular-LatinExt.woff2']) {
    expect(paths).toContain(`/cronos-project/${asset}`);
  }
  await expect(page.locator('.download-link')).toHaveAttribute('href', 'http://127.0.0.1:4173/cronos-project/downloads/Cronos-Windows_P.pak');
  const pakStatus = await page.locator('.download-link').evaluate(async (link) => (await fetch(link.href, { method: 'HEAD' })).status);
  expect(pakStatus).toBe(200);
  expect(requests.filter((entry) => entry.status >= 400 && !entry.url.includes('favicon'))).toEqual([]);
  expect(requests.map((entry) => new URL(entry.url).pathname)).toContain('/cronos-project/downloads/Cronos-Windows_P.pak');
});
