import { expect, test } from '@playwright/test';
import { build, preview } from 'vite';

/** Compila la aplicación con el número de versión a la vista. */
async function publish(version: number, outDir: string) {
  await build({
    logLevel: 'error',
    build: { outDir, emptyOutDir: true },
    plugins: [
      {
        name: 'visible-version',
        transformIndexHtml: (html) =>
          html.replace('</body>', `<p>Versión ${String(version)}</p></body>`),
      },
    ],
  });
}

test('una versión nueva se descarga en una visita y se aplica sola en la siguiente', async ({
  context,
}, testInfo) => {
  const outDir = testInfo.outputPath('site');
  await publish(1, outDir);
  const server = await preview({
    logLevel: 'error',
    build: { outDir },
    preview: { port: 4174 },
  });

  try {
    const url = new URL('/518', server.resolvedUrls?.local[0]).href;

    const firstVisit = await context.newPage();
    await firstVisit.goto(url);
    await firstVisit.evaluate(() => navigator.serviceWorker.ready);
    await firstVisit.close();

    await publish(2, outDir);

    // Esta visita descarga la versión nueva, pero no cambia lo que se está viendo.
    const secondVisit = await context.newPage();
    const updated = context.waitForEvent('serviceworker');
    await secondVisit.goto(url);
    const worker = await updated;
    await expect
      .poll(() => worker.evaluate('self.serviceWorker.state'))
      .toBe('activated');
    await expect(secondVisit.getByText('Versión 1')).toBeVisible();

    const thirdVisit = await context.newPage();
    await thirdVisit.goto(url);
    await expect(thirdVisit.getByText('Versión 2')).toBeVisible();
    await expect(thirdVisit.getByText('Posición 518')).toBeVisible();
  } finally {
    await server.close();
  }
});
