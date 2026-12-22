import { expect, test } from '@playwright/test';

const title = 'Ajedrez 960: posiciones iniciales de Chess960';
const description =
  'Elige o sortea una de las 960 posiciones iniciales de Chess960 y mira cómo se colocan las piezas.';
const image = 'https://ajedrez960.netlify.app/vista-previa.png';
const imageAlt =
  'Ajedrez 960, con las ocho piezas blancas de una posición inicial en su primera fila.';

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of ['/', '/518']) {
    test(`${path} incluye el título y los metadatos para compartir`, async ({
      page,
    }) => {
      await page.goto(path);

      await expect(page).toHaveTitle(title);
      const metadata = {
        description,
        'og:type': 'website',
        'og:site_name': 'Ajedrez 960',
        'og:locale': 'es_ES',
        'og:title': title,
        'og:description': description,
        'og:image': image,
        'og:image:type': 'image/png',
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': imageAlt,
        'twitter:card': 'summary_large_image',
        'twitter:title': title,
        'twitter:description': description,
        'twitter:image': image,
        'twitter:image:alt': imageAlt,
      };
      for (const [name, content] of Object.entries(metadata)) {
        const attribute = name.startsWith('og:') ? 'property' : 'name';
        await expect(
          page.locator(`meta[${attribute}="${name}"]`),
        ).toHaveAttribute('content', content);
      }
    });
  }
});

test('el título no se duplica al cargar la aplicación', async ({ page }) => {
  await page.goto('/518');
  await expect(page.getByText('Posición 518')).toBeVisible();

  await expect(page).toHaveTitle('Posición 518 · Ajedrez 960');
  await expect(page.locator('head > title, body > title')).toHaveCount(1);
});

test('la imagen se publica con la web y mide lo que se anuncia', async ({
  page,
}) => {
  await page.goto('/518');
  const size = await page.evaluate(async (src) => {
    const preview = new Image();
    preview.src = src;
    await preview.decode();
    return [preview.naturalWidth, preview.naturalHeight];
  }, new URL(image).pathname);

  expect(size).toEqual([1200, 630]);
});
