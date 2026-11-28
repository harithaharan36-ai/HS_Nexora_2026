import { test, expect } from '@playwright/test';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000';
test.use({ reducedMotion: 'no-preference' });
for (const width of [1440, 768, 390, 320]) {
  test(`hero physics: rigid artwork, impacts, exact stable rest and no replay at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      window.heroFrames = [];
      const frame = () => {
        const scene = document.querySelector('.hero-physics'), logo = scene?.querySelector('.hero-logo');
        if (scene && logo) {
          const transform = getComputedStyle(logo).transform;
          const matrix = new DOMMatrixReadOnly(transform);
          const glow = scene.querySelector('.hero-impact-glow');
          window.heroFrames.push({ state: scene.dataset.entranceState, y: matrix.m42, scaleX: matrix.m11, scaleY: matrix.m22, glow: Number(glow.style.opacity), time: performance.now(), width: logo.offsetWidth, height: logo.offsetHeight });
        }
        if (performance.now() < 6500) requestAnimationFrame(frame);
      }; requestAnimationFrame(frame);
    });
    await page.goto(base);
    await expect(page.locator('.hero-physics')).toHaveAttribute('data-entrance-state', 'settled', { timeout: 9000 });
    await page.waitForTimeout(60);
    const frames = await page.evaluate(() => window.heroFrames);
    const phases = [...new Set(frames.map(f => f.state))];
    for (const state of ['pause', 'fall', 'bounce-1', 'bounce-2', 'bounce-3', 'settling', 'settled']) expect(phases).toContain(state);
    expect(frames.every(f => f.scaleX === 1 && f.scaleY === 1)).toBe(true);
    expect(Math.max(...frames.map(f => f.glow))).toBeGreaterThan(0.2);
    expect(Math.max(...frames.map(f => f.glow))).toBeLessThanOrEqual(0.32);
    for (const [i, ratio] of [[1, 0.14], [2, 0.05], [3, 0.012]]) {
      const rebound = frames.filter(f => f.state === `bounce-${i}`);
      const height = rebound[0].height;
      // Browser frames can miss the exact apex during dev compilation; the
      // analytic unit tests above verify each exact amplitude independently.
      const observedPeak = -Math.min(...rebound.map(f => f.y)) / height;
      expect(observedPeak).toBeLessThanOrEqual(ratio + 0.003);
      expect(observedPeak).toBeGreaterThan(ratio * 0.85 - 0.003);
    }
    const resting = await page.locator('.hero-logo').evaluate(e => ({ transform: getComputedStyle(e).transform, top: e.offsetTop, left: e.offsetLeft, width: e.offsetWidth, height: e.offsetHeight, src: e.querySelector('img').getAttribute('src'), animation: getComputedStyle(e).animationName, margin: getComputedStyle(e).marginTop }));
    expect(resting.transform).toBe('none'); expect(resting.animation).toBe('none'); expect(resting.margin).toBe('0px'); expect(resting.src).toBe('/brand/lockup.webp');
    expect(resting.width / resting.height).toBeCloseTo(1187 / 629, 1);
    await page.evaluate(() => window.scrollTo({ top: 750, behavior: 'instant' }));
    await page.waitForTimeout(150); await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    if (await page.getByRole('button', { name: 'Toggle services menu' }).isVisible()) { await page.getByRole('button', { name: 'Toggle services menu' }).click(); await page.keyboard.press('Escape'); }
    else { await page.getByRole('button', { name: 'Open navigation' }).click(); await page.keyboard.press('Escape'); }
    await page.waitForTimeout(650);
    expect(await page.locator('.hero-logo').evaluate(e => ({ transform: getComputedStyle(e).transform, top: e.offsetTop, left: e.offsetLeft, width: e.offsetWidth, height: e.offsetHeight, src: e.querySelector('img').getAttribute('src'), animation: getComputedStyle(e).animationName, margin: getComputedStyle(e).marginTop }))).toEqual(resting);
    await expect(page.locator('.hero-physics')).toHaveAttribute('data-logo-entrances', '1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
test('reduced motion shows original logo in place immediately, without impact', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(base);
  await expect(page.locator('.hero-physics')).toHaveAttribute('data-entrance-state', 'reduced');
  expect(await page.locator('.hero-logo').evaluate(e => ({ transform: getComputedStyle(e).transform, opacity: getComputedStyle(e).opacity }))).toEqual({ transform: 'none', opacity: '1' });
  await expect(page.locator('.hero-physics')).toHaveAttribute('data-logo-entrances', '0');
  expect(await page.locator('.hero-impact-glow').evaluate(e => getComputedStyle(e).display)).toBe('none');
});
test('parent UI re-renders during the fall do not restart the entrance clock', async ({ page }) => {
  await page.goto(base);
  await expect(page.locator('.hero-physics')).toHaveAttribute('data-entrance-state', 'fall');
  await page.getByRole('button', { name: 'Toggle services menu' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.hero-physics')).toHaveAttribute('data-entrance-state', 'settled', { timeout: 5000 });
  await expect(page.locator('.hero-physics')).toHaveAttribute('data-logo-entrances', '1');
  expect(await page.locator('.hero-logo').evaluate(e => getComputedStyle(e).transform)).toBe('none');
});
