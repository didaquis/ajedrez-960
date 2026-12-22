import { expect, test } from '@playwright/test';
import { expectPosition } from './board';

test('tras la primera visita se puede abrir una posición sin conexión', async ({
  context,
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  await page.goto('/518');

  await expectPosition(page, 518);

  await page.getByRole('link', { name: 'licencia BSD' }).click();
  await expect(page.getByText('Colin M.L. Burnett')).toBeVisible();
});

test('sin conexión, una dirección no válida también muestra la página 404', async ({
  context,
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  await page.goto('/hola');

  await expect(
    page.getByRole('heading', {
      name: 'Esta dirección no corresponde a ninguna posición',
    }),
  ).toBeVisible();
  await expect(page).toHaveURL('/hola');
});
