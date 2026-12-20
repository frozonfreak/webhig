import { expect, test } from '@playwright/test';

const fixture = (file) => new URL('../' + file, import.meta.url).href;

test('document content has semantic landmarks and a working skip link at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(fixture('content-marketing/document.html'));
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(main.getByRole('img', { name: /illustrative notebook/i })).toBeVisible();
  await page.getByRole('link', { name: 'Skip to main content' }).focus();
  await page.keyboard.press('Enter');
  await expect(main).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('reduced motion retains content and disables scroll-driven animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(fixture('scroll-driven-motion/index.html'));
  await expect(page.getByRole('heading', { name: 'Rain garden checklist' })).toBeVisible();
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
    true,
  );
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('modal makes outside controls unfocusable and returns focus on dismissal', async ({
  page,
}) => {
  await page.goto(fixture('native-overlays-and-corners/index.html'));
  const trigger = page.getByRole('button', { name: 'Open preview' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Preview' });
  const close = dialog.getByRole('button', { name: 'Close preview' });
  await expect(close).toBeFocused();
  await page.locator('#open-draft').evaluate((button) => button.focus());
  await expect(close).toBeFocused();
  for (const key of ['Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(
      await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || document.querySelector('#preview').contains(active);
      }),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('declared dark and light palettes render their authored background before JS', async ({
  browser,
}, testInfo) => {
  for (const [scheme, color] of [
    ['light', [255, 255, 255, 255]],
    ['dark', [18, 20, 26, 255]],
  ]) {
    const context = await browser.newContext({
      colorScheme: scheme,
      javaScriptEnabled: false,
      deviceScaleFactor: 1,
    });
    try {
      const page = await context.newPage();
      await page.goto(fixture('safari-27-3-adaptive-dark-mode.html'));
      await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
        'content',
        'light dark',
      );
      const screenshot = await page.screenshot({ path: testInfo.outputPath(scheme + '.png') });
      const pixel = await page.evaluate(async (data) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        return Array.from(ctx.getImageData(0, 0, 1, 1).data);
      }, screenshot.toString('base64'));
      expect(pixel).toEqual(color);
    } finally {
      await context.close();
    }
  }
});

test('accessibility fixture exposes the referenced button name and nested frame control', async ({
  page,
}) => {
  await page.goto(fixture('safari-27-3-accessibility.html'));
  await expect(page.getByRole('button', { name: 'Review draft', exact: true })).toBeVisible();
  await expect(
    page
      .frameLocator('iframe')
      .frameLocator('iframe')
      .getByRole('button', { name: 'Review in inner frame' }),
  ).toBeVisible();
});
