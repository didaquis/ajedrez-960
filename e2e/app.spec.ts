import { expect, test } from '@playwright/test';

test('al abrir la web se ve el título', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Ajedrez 960');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Ajedrez 960' }),
  ).toBeVisible();
});
