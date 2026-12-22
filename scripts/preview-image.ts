/**
 * Genera `public/vista-previa.png`, la imagen que acompaña a los enlaces
 * compartidos. Usa los mismos colores, tipografía y piezas que la web.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { type FirstRankPiece, firstRankOf } from '../src/position.ts';
import { previewImage } from '../src/preview-image.ts';
import { texts } from '../src/texts.ts';

/** Cualquiera sirve menos la clásica: tiene que verse que las piezas cambian de sitio. */
const POSITION_NUMBER = 300;

const PIECE_FILES: Record<FirstRankPiece, string> = {
  K: 'white-king',
  Q: 'white-queen',
  R: 'white-rook',
  B: 'white-bishop',
  N: 'white-knight',
};

const root = new URL('../', import.meta.url);
const read = (path: string) => readFile(new URL(path, root), 'utf8');

const fontPath =
  '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2';
const font = await readFile(new URL(`node_modules/${fontPath}`, root));
const tokens = (await read('src/tokens.css')).replace(
  fontPath,
  `data:font/woff2;base64,${font.toString('base64')}`,
);

const squares = await Promise.all(
  firstRankOf(POSITION_NUMBER).map(
    async (piece) =>
      `<div>${await read(`src/pieces/${PIECE_FILES[piece]}.svg`)}</div>`,
  ),
);

const html = `<!doctype html>
<style>
  ${tokens}
  body {
    display: flex;
    flex-direction: column;
    height: 100vh;
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--font);
  }
  h1 {
    margin: auto;
    font-size: 200px;
    font-weight: var(--weight-strong);
    letter-spacing: -0.04em;
    line-height: 1;
    white-space: nowrap;
  }
  .rank {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
  }
  .rank div {
    aspect-ratio: 1;
    background: var(--square-light);
  }
  /* a1 es una casilla oscura. */
  .rank div:nth-child(odd) {
    background: var(--square-dark);
  }
  .rank svg {
    display: block;
  }
</style>
<h1>${texts.appName}</h1>
<div class="rank">${squares.join('')}</div>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: previewImage.width, height: previewImage.height },
    colorScheme: 'light',
  });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: fileURLToPath(new URL(`public/${previewImage.file}`, root)),
  });
} finally {
  await browser.close();
}
