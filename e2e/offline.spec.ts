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
