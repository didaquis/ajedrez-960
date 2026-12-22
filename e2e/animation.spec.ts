import { expect, type Locator, type Page, test } from '@playwright/test';

const DURATION = 250;

/** Pulsa el control y detiene en su inicio las animaciones que provoca. */
async function clickAndFreeze(control: Locator) {
  await control.evaluate(async (element: HTMLElement) => {
    element.click();
    await new Promise((resolve) => setTimeout(resolve));
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
  });
}

async function moveAnimationsTo(page: Page, time: number) {
  await page.evaluate((currentTime) => {
    for (const animation of document.getAnimations()) {
      animation.currentTime = currentTime;
    }
  }, time);
}

/** Piezas de una fila según dónde se ven, en casillas desde el borde izquierdo. */
async function shownPieces(page: Page, rank: 1 | 8) {
  const row = page.getByRole('row', { name: new RegExp(`^${String(rank)}`) });
  return row.evaluate((element) => {
    const squares = element.querySelectorAll('td');
    const { left, width } =
      squares[0]?.getBoundingClientRect() ?? new DOMRect();
    return Array.from(element.querySelectorAll('img'), (img) => ({
      name: img.alt.split(' ')[0] ?? '',
      at: (img.getBoundingClientRect().left - left) / width,
    })).sort((a, b) => a.at - b.at);
  });
}

/** Lo que se ve en una fila, con un punto en cada casilla vacía. */
async function shownRank(page: Page, rank: 1 | 8 = 1) {
  const initials: Record<string, string> = {
    rey: 'K',
    dama: 'Q',
    torre: 'R',
    alfil: 'B',
    caballo: 'N',
  };
  const squares = Array<string>(8).fill('.');
  for (const { name, at } of await shownPieces(page, rank)) {
    expect(at).toBeCloseTo(Math.round(at), 1);
    squares[Math.round(at)] = initials[name] ?? '?';
  }
  return squares.join('');
}

test('al cambiar de posición las piezas se deslizan a su nueva casilla', async ({
  page,
}) => {
  await page.goto('/518');

  await clickAndFreeze(page.getByRole('button', { name: 'Posición 519' }));

  for (const rank of [1, 8] as const) {
    expect(await shownRank(page, rank)).toBe('RNBQKBNR');
  }
  await moveAnimationsTo(page, DURATION - 1);
  for (const rank of [1, 8] as const) {
    expect(await shownRank(page, rank)).toBe('RNBQKNRB');
  }
});

for (const { name, path, before, after } of [
  {
    name: 'el rey y la torre intercambian sus casillas',
    path: '/3', // BQNNRKRB
    before: '....RKR.',
    after: '....RRK.',
  },
  {
    name: 'la torre acaba donde empezaba la otra',
    path: '/0', // BBQNNRKR
    before: '......KR',
    after: '.....RK.',
  },
]) {
  test(`al ver un enroque se deslizan las piezas que enrocan: ${name}`, async ({
    page,
  }) => {
    await page.goto(path);

    await clickAndFreeze(page.getByRole('radio', { name: 'Enroque corto' }));

    for (const rank of [1, 8] as const) {
      expect(await shownRank(page, rank)).toBe(before);
    }
    await moveAnimationsTo(page, DURATION - 1);
    for (const rank of [1, 8] as const) {
      expect(await shownRank(page, rank)).toBe(after);
    }
  });
}

test('con las negras abajo las piezas también salen de su casilla anterior', async ({
  page,
}) => {
  await page.goto('/518');
  await page.getByRole('button', { name: 'Girar el tablero' }).click();

  await clickAndFreeze(page.getByRole('button', { name: 'Posición 519' }));

  expect(await shownRank(page)).toBe('RNBKQBNR');
  await moveAnimationsTo(page, DURATION - 1);
  expect(await shownRank(page)).toBe('BRNKQBNR');
});

test('si se interrumpe la animación las piezas siguen desde donde se ven', async ({
  page,
}) => {
  await page.goto('/518');
  await clickAndFreeze(page.getByRole('button', { name: 'Posición 519' }));
  await moveAnimationsTo(page, DURATION / 2);
  const interrupted = await shownPieces(page, 1);
  expect(interrupted.some(({ at }) => at % 1 > 0.1)).toBe(true);

  await clickAndFreeze(page.getByRole('button', { name: 'Posición 520' }));

  const resumed = await shownPieces(page, 1);
  expect(resumed.map(({ name }) => name)).toEqual(
    interrupted.map(({ name }) => name),
  );
  resumed.forEach(({ at }, index) => {
    expect(at).toBeCloseTo(interrupted[index]?.at ?? NaN, 1);
  });
});

test('girar el tablero durante la animación deja cada pieza en su casilla', async ({
  page,
}) => {
  await page.goto('/518');
  await clickAndFreeze(page.getByRole('button', { name: 'Posición 519' }));

  await clickAndFreeze(page.getByRole('button', { name: 'Girar el tablero' }));

  expect(await shownRank(page)).toBe('BRNKQBNR');
});

test('pulsar muchas veces seguidas acaba en la posición correcta', async ({
  page,
}) => {
  await page.goto('/518');
  await page
    .getByRole('button', { name: 'Posición 519' })
    .evaluate(async (button: HTMLElement) => {
      for (let i = 0; i < 9; i++) {
        button.click();
        // React aplica cada pulsación al acabar el evento.
        await Promise.resolve();
      }
    });
  for (let target = 526; target >= 519; target--) {
    await page
      .getByRole('button', { name: `Posición ${String(target)}` })
      .click();
  }

  await expect(page).toHaveURL('/519');
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished)),
  );
  expect(await shownRank(page)).toBe('RNBQKNRB');
});

test('sin animación si el sistema pide movimiento reducido', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/518');

  await clickAndFreeze(page.getByRole('button', { name: 'Posición 519' }));

  expect(await shownRank(page)).toBe('RNBQKNRB');
});

test('al pasar de un enroque al otro, una torre que no se veía sale de su casilla inicial', async ({
  page,
}) => {
  await page.goto('/0'); // BBQNNRKR: en el enroque corto falta la torre de f1
  await clickAndFreeze(page.getByRole('radio', { name: 'Enroque corto' }));
  await moveAnimationsTo(page, DURATION);

  await clickAndFreeze(page.getByRole('radio', { name: 'Enroque largo' }));

  // Las dos torres salen de f1.
  expect(await shownRank(page)).toBe('.....RK.');
  await moveAnimationsTo(page, DURATION - 1);
  expect(await shownRank(page)).toBe('..KR...R');
});
