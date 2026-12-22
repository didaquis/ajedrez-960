import { expect, test } from '@playwright/test';

test('al abrir la URL de una posición se ve su tablero', async ({ page }) => {
  await page.goto('/518');

  await expect(page).toHaveTitle('Ajedrez 960');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Ajedrez 960' }),
  ).toBeVisible();
  await expect(page.getByText('Posición 518')).toBeVisible();

  const pieces = page.getByRole('table').getByRole('img');
  await expect(pieces).toHaveCount(32);
  for (const piece of await pieces.all()) {
    await expect(piece).not.toHaveJSProperty('naturalWidth', 0);
  }
});

test('«atrás» no se queda atrapado en la portada', async ({ page }) => {
  await page.goto('/518');
  await page.goto('/');
  await expect(page).toHaveURL(/\/\d{1,3}$/);

  await page.goBack();

  await expect(page).toHaveURL('/518');
  await expect(page.getByText('Posición 518')).toBeVisible();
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
