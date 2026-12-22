import { expect, test } from '@playwright/test';
import { expectPosition } from './board';

test('al abrir la URL de una posición se ve su tablero', async ({ page }) => {
  await page.goto('/518');

  await expect(page).toHaveTitle('Ajedrez 960');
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

test('la licencia de las piezas se publica con la web', async ({ page }) => {
  await page.goto('/518');
  await page.getByRole('link', { name: 'licencia BSD' }).click();

  await expect(page.getByText('Colin M.L. Burnett')).toBeVisible();
});
