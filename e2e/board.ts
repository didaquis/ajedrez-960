import { expect, type Page } from '@playwright/test';

/** Comprueba que se ve la posición con las 32 piezas cargadas. */
export async function expectPosition(page: Page, positionNumber: number) {
  await expect(
    page.getByText(`Posición ${String(positionNumber)}`),
  ).toBeVisible();

  const pieces = page.getByRole('table').getByRole('img');
  await expect(pieces).toHaveCount(32);
  for (const piece of await pieces.all()) {
    await expect(piece).not.toHaveJSProperty('naturalWidth', 0);
  }
}
