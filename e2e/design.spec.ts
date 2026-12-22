import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { failToCopyFen } from './copy';

const VIEWS = ['Inicial', 'Enroque corto', 'Enroque largo'];

/** Mínimo de WCAG 2.1 AA para gráficos y componentes de la interfaz. */
const MIN_GRAPHIC_CONTRAST = 3;

type Rgb = readonly [number, number, number];

const BLACK: Rgb = [0, 0, 0];

function luminance(color: Rgb) {
  const [r, g, b] = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: Rgb, other: Rgb) {
  const [dark, light] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  ) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Color opaco con el que se pinta un elemento. */
async function colorOf(
  page: Page,
  selector: string,
  property: string,
  pseudoElement?: string,
): Promise<Rgb> {
  const value = await page
    .locator(selector)
    .first()
    .evaluate(
      (element, [name, pseudo]) =>
        getComputedStyle(element, pseudo).getPropertyValue(name),
      [property, pseudoElement] as const,
    );
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value);
  if (!channels) {
    throw new Error(`${selector}: «${value}» is not an opaque color`);
  }
  return [Number(channels[1]), Number(channels[2]), Number(channels[3])];
}

for (const width of [320, 360]) {
  test(`a ${String(width)} px de ancho el tablero se ve completo y sin desplazamiento horizontal`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/518');

    for (const view of VIEWS) {
      await page.getByRole('radio', { name: view }).check();

      await expect(page.getByRole('table')).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  });
}

test('con el texto al doble de tamaño nada se corta ni se sale en el móvil', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/518');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await page.getByRole('radio', { name: 'Enroque corto' }).check();
  await failToCopyFen(page);

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  const overflowing = await page
    .locator('h1, h2, button, label, p:not(.visually-hidden)')
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.scrollWidth > element.clientWidth)
        .map((element) => element.textContent),
    );
  expect(overflowing).toEqual([]);
});

test('la página 404 cabe en el móvil, también con el texto al doble de tamaño', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/hola');
  await page.getByRole('button', { name: 'Ver posición' }).click();
  await expect(page.getByRole('alert')).toBeVisible();

  for (const fontSize of ['100%', '200%']) {
    await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
});

test('en una pantalla de escritorio el tablero y los controles se ven sin desplazarse', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/518');

  await expect(page.getByRole('table')).toBeInViewport({ ratio: 1 });
  for (const name of [
    'Posición 517',
    'Sortear posición',
    'Posición 519',
    'Ver posición',
    'Girar el tablero',
    'Copiar enlace',
    'Copiar FEN',
  ]) {
    await expect(page.getByRole('button', { name })).toBeInViewport({
      ratio: 1,
    });
  }
  await expect(page.getByRole('group')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    720,
  );
});

test('en el móvil, el selector de enroque se ve sin desplazarse', async ({
  page,
}) => {
  // Un móvil de 390 × 844 px con las barras del navegador.
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/518');

  await expect(page.getByRole('table')).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole('button', { name: 'Sortear posición' }),
  ).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByRole('group')).toBeInViewport({ ratio: 1 });
});

test('en el móvil, al elegir un enroque asoma su explicación', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/93');
  await page.getByRole('radio', { name: 'Enroque largo' }).check();

  await expect(
    page.getByText('El rey va de e1 a c1 y la torre de c1 a d1.'),
  ).toBeInViewport({ ratio: 1 });
});

test('a 320 px de ancho la etiqueta del número ocupa como mucho dos líneas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/518');

  const lines = await page
    .getByText('Posición de 0 a 959')
    .evaluate(
      (label) =>
        label.getBoundingClientRect().height /
        parseFloat(getComputedStyle(label).lineHeight),
    );
  expect(Math.round(lines)).toBeLessThanOrEqual(2);

  // El campo y las dos posiciones contiguas comparten fila.
  const tops = await Promise.all(
    [
      page.getByRole('button', { name: 'Posición 517' }),
      page.locator('.number-field'),
      page.getByRole('button', { name: 'Posición 519' }),
    ].map(async (control) => (await control.boundingBox())?.y),
  );
  expect(new Set(tops).size).toBe(1);
});

test('en el móvil, la página 404 se alinea con la de una posición', async ({
  page,
}) => {
  await page.setViewportSize({ width: 412, height: 732 });
  const nameBox = () =>
    page.getByRole('heading', { name: 'Ajedrez 960' }).boundingBox();
  await page.goto('/518');
  const expected = await nameBox();

  await page.goto('/hola');
  expect(await nameBox()).toEqual(expected);
});

// Sin las barras del navegador ni, en un iPhone, los márgenes de la muesca.
for (const { width, height } of [
  { width: 640, height: 320 },
  { width: 667, height: 331 },
  { width: 734, height: 342 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
]) {
  test(`en un móvil en horizontal de ${String(width)} × ${String(height)} px el tablero se ve a la vez que los controles`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/518');

    const board = page.getByRole('table');
    await expect(board).toBeInViewport({ ratio: 1 });
    for (const name of [
      'Posición 517',
      'Sortear posición',
      'Posición 519',
      'Ver posición',
    ]) {
      await expect(page.getByRole('button', { name })).toBeInViewport({
        ratio: 1,
      });
    }

    // El panel es más alto que la pantalla: al recorrerlo, el tablero no se va.
    for (const view of VIEWS) {
      await page.getByRole('radio', { name: view }).check();
      await page
        .getByRole('button', { name: 'Copiar FEN' })
        .scrollIntoViewIfNeeded();
      await expect(board).toBeInViewport({ ratio: 1 });
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}

test('el tema es oscuro aunque el sistema pida el claro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/518');

  expect(
    luminance(await colorOf(page, 'body', 'background-color')),
  ).toBeLessThan(0.05);
  // Con él, el navegador pinta en oscuro las barras de desplazamiento y los campos.
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('cumple WCAG 2.1 AA en todas las vistas y con los avisos de error', async ({
  page,
}) => {
  await page.goto('/518');
  await page.getByRole('button', { name: 'Ver posición' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await failToCopyFen(page);

  for (const view of VIEWS) {
    await page.getByRole('radio', { name: view }).check();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(violations).toEqual([]);
  }
});

test('con colores forzados, el botón del campo no lleva un marco grueso', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/518');

  await expect(page.getByRole('button', { name: 'Ver posición' })).toHaveCSS(
    'border-width',
    '0px 0px 0px 1px',
  );
});

test('la página 404 cumple WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/hola');
  await page.getByRole('button', { name: 'Ver posición' }).click();
  await expect(page.getByRole('alert')).toBeVisible();

  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
});

for (const { name, media } of [
  { name: 'con los colores de la web', media: {} },
  {
    name: 'con colores forzados oscuros',
    media: { forcedColors: 'active', colorScheme: 'dark' },
  },
  {
    name: 'con colores forzados claros',
    media: { forcedColors: 'active', colorScheme: 'light' },
  },
] as const) {
  test(`las piezas y las marcas del enroque contrastan con las casillas ${name}`, async ({
    page,
  }) => {
    await page.emulateMedia(media);
    await page.goto('/518');
    await page.getByRole('radio', { name: 'Enroque corto' }).check();

    // a8 es blanca y b8, negra.
    const lightSquare = await colorOf(
      page,
      'tbody td:nth-of-type(1)',
      'background-color',
    );
    const darkSquare = await colorOf(
      page,
      'tbody td:nth-of-type(2)',
      'background-color',
    );
    const marks = [
      await colorOf(page, '.mark-from', 'border-top-color', '::before'),
      await colorOf(page, '.mark-to', 'border-top-color', '::after'),
      await colorOf(page, '.castling-arrow', 'stroke'),
      await colorOf(page, '.castling-arrows marker', 'fill'),
    ];

    expect(lightSquare).not.toEqual(darkSquare);
    for (const square of [lightSquare, darkSquare]) {
      // Las piezas de ambos bandos tienen el contorno negro.
      for (const drawing of [BLACK, ...marks]) {
        expect(contrast(drawing, square)).toBeGreaterThanOrEqual(
          MIN_GRAPHIC_CONTRAST,
        );
      }
    }
  });
}
