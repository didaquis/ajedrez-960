import { expect, test } from '@playwright/test';

test('tras la primera visita se puede abrir una posición sin conexión', async ({
  context,
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  await page.goto('/518');

  await expect(page.getByText('Posición 518')).toBeVisible();
  const pieces = page.getByRole('table').getByRole('img');
  await expect(pieces).toHaveCount(32);
  for (const piece of await pieces.all()) {
    await expect(piece).not.toHaveJSProperty('naturalWidth', 0);
  }

  await page.getByRole('link', { name: 'licencia BSD' }).click();
  await expect(page.getByText('Colin M.L. Burnett')).toBeVisible();
});
