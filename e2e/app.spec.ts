import { expect, test } from '@playwright/test';
import { expectPosition } from './board';

test('al abrir la URL de una posición se ve su tablero', async ({ page }) => {
  await page.goto('/518');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Ajedrez 960' }),
  ).toBeVisible();
  await expectPosition(page, 518);
});

test('«atrás» no se queda atrapado en la portada', async ({ page }) => {
  await page.goto('/518');
  await page.goto('/');
  await expect(page).toHaveURL(/\/\d{1,3}$/);

  await page.goBack();

  await expect(page).toHaveURL('/518');
  await expect(page.getByText('Posición 518')).toBeVisible();
});

test('una dirección no válida muestra la página 404 y «atrás» funciona al llegar y al salir', async ({
  page,
}) => {
  const heading = page.getByRole('heading', {
    name: 'Esta dirección no corresponde a ninguna posición',
  });
  await page.goto('/518');
  await page.goto('/hola');
  await expect(heading).toBeVisible();
  await expect(page).toHaveURL('/hola');
  await expect(page).toHaveTitle('Página no encontrada · Ajedrez 960');
  await expect(page.locator('head > title, body > title')).toHaveCount(1);

  await page.getByRole('button', { name: 'Sortear' }).click();
  await expect(page).toHaveURL(/\/\d{1,3}$/);
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page).toHaveTitle(
    'Ajedrez 960: posiciones iniciales de Chess960',
  );

  await page.goBack();
  await expect(page).toHaveURL('/hola');
  await expect(heading).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/518');
  await expectPosition(page, 518);
});

test('la licencia de las piezas se publica con la web', async ({ page }) => {
  await page.goto('/518');
  await page.getByRole('link', { name: 'licencia BSD' }).click();

  await expect(page.getByText('Colin M.L. Burnett')).toBeVisible();
});

test('elegir un número, avanzar, sortear y volver atrás', async ({ page }) => {
  await page.goto('/518');

  const field = page.getByRole('textbox', { name: 'Número de posición' });
  await field.fill('958');
  await field.press('Enter');
  await expect(page).toHaveURL('/958');
  await expect(page.getByText('Posición 958')).toBeVisible();

  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page).toHaveURL('/959');
  await expect(page.getByText('Posición 959')).toBeVisible();

  await page.getByRole('button', { name: 'Sortear' }).click();
  await expect(page).not.toHaveURL('/959');
  await expect(page).toHaveURL(/\/\d{1,3}$/);
  await expect(page.getByText('Posición 959')).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL('/959');
  await expect(page.getByText('Posición 959')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/958');
  await expect(page.getByText('Posición 958')).toBeVisible();
});

test('ver un enroque y volver a la vista inicial al cambiar de posición', async ({
  page,
}) => {
  await page.goto('/518');
  const pieces = page.getByRole('table').getByRole('img');

  await page.getByRole('radio', { name: 'Enroque corto' }).check();
  await expect(
    page.getByText('El rey va de e1 a g1 y la torre de h1 a f1.'),
  ).toBeVisible();
  await expect(pieces).toHaveCount(6);
  await expect(page).toHaveURL('/518');

  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.getByRole('radio', { name: 'Inicial' })).toBeChecked();
  await expect(pieces).toHaveCount(32);
});

test('girar el tablero con el teclado y mantenerlo al cambiar de posición', async ({
  page,
}) => {
  await page.goto('/518');
  const a1 = page.getByRole('row', { name: /^1/ }).getByRole('cell').last();
  const h8 = page.getByRole('row', { name: /^8/ }).getByRole('cell').first();

  await page.getByRole('button', { name: 'Girar el tablero' }).press('Enter');

  await expect(
    page.getByRole('table', { name: 'Tablero visto desde las negras' }),
  ).toBeVisible();
  await expect(page).toHaveURL('/518');
  // Tanto a1 como h8 son casillas negras, también con el tablero girado.
  const dark = await a1.evaluate(
    (cell) => getComputedStyle(cell).backgroundColor,
  );
  await expect(h8).toHaveCSS('background-color', dark);
  await expect(
    page.getByRole('row', { name: /^1/ }).getByRole('cell').first(),
  ).not.toHaveCSS('background-color', dark);

  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page).toHaveURL('/519');
  await expect(
    page.getByRole('table', { name: 'Tablero visto desde las negras' }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole('table', { name: 'Tablero visto desde las blancas' }),
  ).toBeVisible();
});

test('copiar el enlace, la notación y el FEN', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/518');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await page.getByRole('button', { name: 'Copiar enlace' }).click();
  await expect(page.getByText('Enlace copiado')).toBeVisible();
  expect(await clipboard()).toBe(page.url());

  await page.getByRole('button', { name: 'Copiar notación' }).click();
  await expect(page.getByText('Notación copiada')).toBeVisible();
  expect(await clipboard()).toBe('RNBQKBNR');

  await page.getByRole('button', { name: 'Copiar FEN' }).click();
  await expect(page.getByText('FEN copiado')).toBeVisible();
  expect(await clipboard()).toBe(
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  );
});
