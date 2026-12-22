import { expect, type Page } from '@playwright/test';

/** Pulsa «Copiar FEN» en un navegador que no permite copiar. */
export async function failToCopyFen(page: Page) {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.getByRole('button', { name: 'Copiar FEN' }).click();
  await expect(page.getByRole('textbox', { name: 'FEN' })).toBeVisible();
}
