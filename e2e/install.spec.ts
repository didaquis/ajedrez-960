import { expect, test } from '@playwright/test';

interface Manifest {
  name: string;
  short_name: string;
  start_url: string;
  display: string;
  icons: { src: string; sizes: string; purpose?: string }[];
}

test('se puede instalar como «Ajedrez 960» con su icono', async ({ page }) => {
  await page.goto('/518');
  const cdp = await page.context().newCDPSession(page);
  const { url, data } = await cdp.send('Page.getAppManifest');
  const manifest = JSON.parse(data ?? '{}') as Manifest;

  expect(manifest).toMatchObject({
    name: 'Ajedrez 960',
    short_name: 'Ajedrez 960',
    start_url: '/',
    display: 'standalone',
  });

  // Los tamaños que exige Chromium para ofrecer la instalación.
  const sizes = manifest.icons
    .filter(({ purpose = 'any' }) => purpose === 'any')
    .map((icon) => icon.sizes);
  expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));

  for (const icon of manifest.icons) {
    const realSize = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return `${String(image.naturalWidth)}x${String(image.naturalHeight)}`;
    }, new URL(icon.src, url).href);
    expect(realSize).toBe(icon.sizes);
  }
});
