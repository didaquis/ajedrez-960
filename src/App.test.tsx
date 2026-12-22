import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';

function openAt(path: string) {
  window.history.replaceState(null, '', path);
  render(<App />);
}

/** Lo que un lector de pantalla encuentra en cada casilla de una fila, de izquierda a derecha. */
function piecesInRank(rank: string) {
  const row = screen.getByRole('row', { name: new RegExp(`^${rank}`) });
  return within(row)
    .getAllByRole('cell')
    .map((cell) => within(cell).queryByRole('img')?.getAttribute('alt') ?? '');
}

function press(button: string) {
  fireEvent.click(screen.getByRole('button', { name: button }));
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('muestra el nombre de la aplicación como encabezado principal', () => {
  openAt('/518');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Ajedrez 960' }),
  ).toBeInTheDocument();
});

test('/518 muestra el número y la colocación de la posición clásica', () => {
  openAt('/518');

  expect(screen.getByText('Posición 518')).toBeInTheDocument();
  expect(piecesInRank('1')).toEqual([
    'torre blanca',
    'caballo blanco',
    'alfil blanco',
    'dama blanca',
    'rey blanco',
    'alfil blanco',
    'caballo blanco',
    'torre blanca',
  ]);
  expect(piecesInRank('2')).toEqual(Array(8).fill('peón blanco'));
  for (const rank of ['3', '4', '5', '6']) {
    expect(piecesInRank(rank)).toEqual(Array(8).fill(''));
  }
  expect(piecesInRank('7')).toEqual(Array(8).fill('peón negro'));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('las negras son el reflejo de las blancas', () => {
  openAt('/0');

  // 0 = BBQNNRKR
  expect(piecesInRank('8')).toEqual([
    'alfil negro',
    'alfil negro',
    'dama negra',
    'caballo negro',
    'caballo negro',
    'torre negra',
    'rey negro',
    'torre negra',
  ]);
});

test('cada pieza se dibuja con su imagen', () => {
  // Al importarlas pueden quedar incrustadas, sin el nombre del fichero.
  const images = import.meta.glob<string>('./pieces/*.svg', {
    eager: true,
    import: 'default',
  });
  const fileOf = new Map(
    Object.entries(images).map(([path, src]) => [src, path.split('/').at(-1)]),
  );
  openAt('/518');

  const drawings = screen
    .getAllByRole<HTMLImageElement>('img')
    .map((img) => [img.alt, fileOf.get(img.getAttribute('src') ?? '')]);

  expect(Object.fromEntries(drawings)).toEqual({
    'rey blanco': 'white-king.svg',
    'dama blanca': 'white-queen.svg',
    'torre blanca': 'white-rook.svg',
    'alfil blanco': 'white-bishop.svg',
    'caballo blanco': 'white-knight.svg',
    'peón blanco': 'white-pawn.svg',
    'rey negro': 'black-king.svg',
    'dama negra': 'black-queen.svg',
    'torre negra': 'black-rook.svg',
    'alfil negro': 'black-bishop.svg',
    'caballo negro': 'black-knight.svg',
    'peón negro': 'black-pawn.svg',
  });
});

/** Coordenadas en el orden en que se ven, de arriba abajo y de izquierda a derecha. */
function coordinates() {
  const headers = (role: 'rowheader' | 'columnheader') =>
    screen
      .getAllByRole(role)
      .map((header) => header.textContent)
      .join('');
  return { ranks: headers('rowheader'), files: headers('columnheader') };
}

test('el tablero se ve desde las blancas, con coordenadas', () => {
  openAt('/518');

  expect(
    screen.getByRole('table', { name: 'Tablero visto desde las blancas' }),
  ).toBeInTheDocument();
  expect(coordinates()).toEqual({ ranks: '87654321', files: 'abcdefgh' });
});

test('«Girar el tablero» lo muestra desde las negras, con sus coordenadas', () => {
  // 0 = BBQNNRKR
  openAt('/0');

  press('Girar el tablero');

  expect(
    screen.getByRole('table', { name: 'Tablero visto desde las negras' }),
  ).toBeInTheDocument();
  expect(coordinates()).toEqual({ ranks: '12345678', files: 'hgfedcba' });
  expect(piecesInRank('1')).toEqual([
    'torre blanca',
    'rey blanco',
    'torre blanca',
    'caballo blanco',
    'caballo blanco',
    'dama blanca',
    'alfil blanco',
    'alfil blanco',
  ]);
  expect(piecesInRank('7')).toEqual(Array(8).fill('peón negro'));
});

test('girar dos veces vuelve a la orientación de las blancas', () => {
  openAt('/518');

  press('Girar el tablero');
  press('Girar el tablero');

  expect(
    screen.getByRole('table', { name: 'Tablero visto desde las blancas' }),
  ).toBeInTheDocument();
  expect(coordinates()).toEqual({ ranks: '87654321', files: 'abcdefgh' });
});

test('un lector de pantalla anuncia la nueva orientación', () => {
  openAt('/518');
  const region = screen.getByText('Tablero visto desde las blancas');

  press('Girar el tablero');

  // El anuncio exige que cambie el contenido de la misma región, no que se cree otra.
  expect(region).toHaveTextContent('Tablero visto desde las negras');
  expect(region).toHaveAttribute('aria-live', 'polite');
});

test('/ muestra una posición al azar y la pone en la URL', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const entries = window.history.length;

  openAt('/');

  expect(screen.getByText('Posición 0')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/0');
  expect(window.history).toHaveLength(entries);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('/index.html equivale a la portada', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);

  openAt('/index.html');

  expect(screen.getByText('Posición 0')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/0');
});

test('el título de la página dice qué posición se muestra', () => {
  openAt('/518');
  expect(document.title).toBe('Posición 518 · Ajedrez 960');

  press('Posición 519');
  expect(document.title).toBe('Posición 519 · Ajedrez 960');
});

const notFoundHeading = () =>
  screen.getByRole('heading', {
    level: 2,
    name: 'Esta dirección no corresponde a ninguna posición',
  });

test.each(['/1200', '/960', '/-1', '/abc', '/5.5', '/0518', '/518/abc'])(
  '%s no es válida: muestra la página 404 y conserva la URL',
  (path) => {
    openAt(path);

    expect(notFoundHeading()).toBeInTheDocument();
    expect(document.title).toBe('Página no encontrada · Ajedrez 960');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(path);
    // En la primera carga el foco no se mueve.
    expect(document.body).toHaveFocus();
  },
);

test('en la página 404, «Sortear posición» lleva a una posición y el foco pasa a su titular', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  openAt('/abc');
  const entries = window.history.length;

  press('Sortear posición');

  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
    'Posición 0',
  );
  expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  expect(document.title).toBe('Posición 0 · Ajedrez 960');
  expect(window.location.pathname).toBe('/0');
  expect(window.history).toHaveLength(entries + 1);
});

test('en la página 404 se puede elegir un número, y «atrás» vuelve a ella', async () => {
  openAt('/abc');

  choose('960');
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Escribe un número entre 0 y 959',
  );
  expect(window.location.pathname).toBe('/abc');

  choose('518');
  expect(screen.getByText('Posición 518')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/518');

  window.history.back();

  await waitFor(() => {
    expect(notFoundHeading()).toHaveFocus();
  });
  expect(window.location.pathname).toBe('/abc');
});

test('al cambiar entre posiciones el foco no se mueve', () => {
  openAt('/518');
  const button = screen.getByRole('button', { name: 'Posición 519' });
  button.focus();

  press('Posición 519');

  expect(button).toHaveFocus();
});

test('/518/ equivale a /518', () => {
  openAt('/518/');

  expect(screen.getByText('Posición 518')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/518');
});

test.each([
  ['/518', 517, 519],
  ['/959', 958, 0],
  ['/0', 959, 1],
])('en %s, los botones contiguos muestran %i y %i', (path, previous, next) => {
  openAt(path);

  const steps = [previous, next].map((target) =>
    screen.getByRole('button', { name: `Posición ${String(target)}` }),
  );

  expect(steps.map((button) => button.textContent)).toEqual([
    String(previous),
    String(next),
  ]);
});

test.each([
  ['/518', 519],
  ['/959', 0],
  ['/518', 517],
  ['/0', 959],
])('desde %s se pasa a la posición contigua %i', (path, expected) => {
  openAt(path);
  const entries = window.history.length;

  press(`Posición ${String(expected)}`);

  expect(screen.getByText(`Posición ${String(expected)}`)).toBeInTheDocument();
  expect(window.location.pathname).toBe(`/${String(expected)}`);
  expect(window.history).toHaveLength(entries + 1);
});

test('«Sortear posición» muestra otra posición y la pone en la URL', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  openAt('/0');

  press('Sortear posición');

  expect(screen.getByText('Posición 1')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/1');
});

test('«atrás» vuelve a la posición anterior', async () => {
  openAt('/518');
  press('Posición 519');
  press('Posición 520');

  window.history.back();

  expect(await screen.findByText('Posición 519')).toBeInTheDocument();
  // 519 = RNBQKNRB
  expect(piecesInRank('1')).toEqual([
    'torre blanca',
    'caballo blanco',
    'alfil blanco',
    'dama blanca',
    'rey blanco',
    'caballo blanco',
    'torre blanca',
    'alfil blanco',
  ]);
});

test('un lector de pantalla anuncia la nueva posición completa', () => {
  openAt('/518');
  const heading = screen.getByRole('heading', { level: 2 });

  press('Posición 519');

  // El anuncio exige que cambie el contenido de la misma región, no que se cree otra.
  expect(screen.getByRole('heading', { level: 2 })).toBe(heading);
  expect(heading).toHaveTextContent('Posición 519');
  expect(heading).toHaveAttribute('aria-live', 'polite');
  expect(heading).toHaveAttribute('aria-atomic', 'true');
});

function choose(text: string) {
  fireEvent.change(numberField(), { target: { value: text } });
  press('Ver posición');
}

function numberField() {
  return screen.getByRole('textbox', { name: 'Posición de 0 a 959' });
}

test.each([
  ['0', 0],
  ['959', 959],
  [' 42 ', 42],
])('elegir «%s» muestra la posición %i', (text, expected) => {
  openAt('/518');
  const entries = window.history.length;

  choose(text);

  expect(screen.getByText(`Posición ${String(expected)}`)).toBeInTheDocument();
  expect(window.location.pathname).toBe(`/${String(expected)}`);
  expect(window.history).toHaveLength(entries + 1);
  expect(numberField()).toHaveValue('');
});

test.each(['1200', '960', 'abc', '', ' ', '-1', '5.5', '1e2'])(
  'elegir «%s» avisa y no cambia el tablero',
  (text) => {
    openAt('/518');
    const entries = window.history.length;

    choose(text);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Escribe un número entre 0 y 959',
    );
    expect(numberField()).toBeInvalid();
    expect(numberField()).toHaveAccessibleDescription(
      'Escribe un número entre 0 y 959',
    );
    expect(numberField()).toHaveValue(text);
    expect(screen.getByText('Posición 518')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/518');
    expect(window.history).toHaveLength(entries);
  },
);

test('elegir la posición que ya se muestra no repite la entrada del historial', () => {
  openAt('/518');
  const entries = window.history.length;

  choose('518');

  expect(screen.getByText('Posición 518')).toBeInTheDocument();
  expect(window.history).toHaveLength(entries);
});

test('el campo muestra el número actual sin darlo por escrito', () => {
  openAt('/518');
  expect(numberField()).toHaveAttribute('placeholder', '518');
  expect(numberField()).toHaveValue('');

  press('Posición 519');
  expect(numberField()).toHaveAttribute('placeholder', '519');
});

test('en la página 404 no hay posiciones contiguas ni número actual', () => {
  openAt('/abc');

  expect(numberField()).not.toHaveAttribute('placeholder');
  expect(
    screen.queryByRole('button', { name: /^Posición/ }),
  ).not.toBeInTheDocument();
});

test('el aviso de número no válido desaparece al corregirlo', () => {
  openAt('/518');
  choose('1200');

  fireEvent.change(numberField(), { target: { value: '120' } });

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(numberField()).toBeValid();
});

test('el aviso de número no válido desaparece al cambiar de posición', () => {
  openAt('/518');
  choose('1200');

  press('Posición 519');

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(numberField()).toHaveValue('');
});

test('un lector de pantalla vuelve a anunciar el aviso si se insiste con el mismo valor', () => {
  openAt('/518');
  choose('1200');
  const firstAlert = screen.getByRole('alert');

  press('Ver posición');

  // Solo se anuncia de nuevo si el aviso se inserta otra vez en el documento.
  expect(screen.getByRole('alert')).not.toBe(firstAlert);
});

function show(view: string) {
  fireEvent.click(screen.getByRole('radio', { name: view }));
}

/** Marcas de las casillas de una fila, p. ej. «e1 origen». */
function marksInRank(rank: string) {
  const row = screen.getByRole('row', { name: new RegExp(`^${rank}`) });
  return within(row)
    .getAllByRole('cell')
    .flatMap((cell, index) =>
      cell.textContent
        ? [`${coordinates().files.charAt(index)}${rank} ${cell.textContent}`]
        : [],
    );
}

test('se abre en la vista «Inicial», sin nada del enroque', () => {
  openAt('/518');

  expect(
    screen.getAllByRole('radio').map((radio) => radio.closest('label')),
  ).toEqual([
    screen.getByText('Inicial'),
    screen.getByText('Enroque corto'),
    screen.getByText('Enroque largo'),
  ]);
  expect(screen.getByRole('radio', { name: 'Inicial' })).toBeChecked();
  expect(screen.queryByText(/^El rey/)).not.toBeInTheDocument();
  expect(marksInRank('1')).toEqual([]);
});

test('el enroque corto muestra el resultado en ambos bandos, solo con reyes y torres', () => {
  openAt('/518');

  show('Enroque corto');

  expect(piecesInRank('1')).toEqual([
    'torre blanca',
    '',
    '',
    '',
    '',
    'torre blanca',
    'rey blanco',
    '',
  ]);
  expect(piecesInRank('8')).toEqual([
    'torre negra',
    '',
    '',
    '',
    '',
    'torre negra',
    'rey negro',
    '',
  ]);
  for (const rank of ['2', '3', '4', '5', '6', '7']) {
    expect(piecesInRank(rank)).toEqual(Array(8).fill(''));
  }
  expect(window.location.pathname).toBe('/518');
});

test('marca las casillas de origen y destino en ambos bandos', () => {
  openAt('/518');

  show('Enroque largo');

  expect(marksInRank('1')).toEqual([
    'a1 origen',
    'c1 destino',
    'd1 destino',
    'e1 origen',
  ]);
  expect(marksInRank('8')).toEqual([
    'a8 origen',
    'c8 destino',
    'd8 destino',
    'e8 origen',
  ]);
});

test('una casilla puede ser origen y destino a la vez', () => {
  // 3 = BQNNRKRB
  openAt('/3');

  show('Enroque corto');

  expect(marksInRank('1')).toEqual([
    'f1 origen y destino',
    'g1 origen y destino',
  ]);
});

/** Casillas que une cada flecha según el lugar en que se dibuja, p. ej. «rey e1-g1». */
function arrows() {
  const { ranks, files } = coordinates();
  const svg = document.querySelector('.castling-arrows');
  const squareSize = Number(svg?.getAttribute('viewBox')?.split(' ')[2]) / 8;
  const arrowheadLength = Number(
    svg?.querySelector('marker')?.getAttribute('markerWidth'),
  );
  const squareAt = (x: number, y: number) => {
    // La flecha toca el borde interior de la primera o de la última fila.
    const row = y === squareSize ? 0 : y === 7 * squareSize ? 7 : NaN;
    return files.charAt(Math.floor(x / squareSize)) + (ranks[row] ?? '?');
  };

  return Array.from(svg?.querySelectorAll('.castling-arrow') ?? [], (arrow) => {
    // M x y V giro H x V y
    const [startX, startY, turnY = NaN, endX, baseY = NaN] = Array.from(
      arrow.getAttribute('d')?.matchAll(/\d+/g) ?? [],
      Number,
    );
    // La línea acaba en la base de la punta, que sigue en la misma dirección.
    const endY = baseY + Math.sign(baseY - turnY) * arrowheadLength;
    const piece = arrow.matches('.castling-arrow-king') ? 'rey' : 'torre';
    return `${piece} ${squareAt(startX ?? NaN, startY ?? NaN)}-${squareAt(endX ?? NaN, endY)}`;
  }).sort();
}

test('las flechas van del origen al destino, también con el tablero girado', () => {
  openAt('/518');
  show('Enroque largo');
  const expected = ['rey e1-c1', 'rey e8-c8', 'torre a1-d1', 'torre a8-d8'];

  expect(arrows()).toEqual(expected);

  press('Girar el tablero');
  expect(arrows()).toEqual(expected);
});

test('la pieza que no se mueve en el enroque no tiene flecha', () => {
  // 0 = BBQNNRKR: el rey ya está en g.
  openAt('/0');

  show('Enroque corto');

  expect(arrows()).toEqual(['torre h1-f1', 'torre h8-f8']);
});

test.each([
  [
    '/518',
    'Enroque corto',
    'El rey va de e1 a g1 y la torre de h1 a f1.',
    'Deben estar libres f1 y g1.',
  ],
  [
    '/518',
    'Enroque largo',
    'El rey va de e1 a c1 y la torre de a1 a d1.',
    'Deben estar libres b1, c1 y d1.',
  ],
  [
    '/0',
    'Enroque corto',
    'El rey no se mueve de g1 y la torre va de h1 a f1.',
    'Debe estar libre f1.',
  ],
  [
    '/10',
    'Enroque largo',
    'El rey va de g1 a c1 y la torre no se mueve de d1.',
    'Deben estar libres c1, e1 y f1.',
  ],
  [
    '/3',
    'Enroque corto',
    'El rey y la torre intercambian sus casillas: el rey va de f1 a g1 y la torre de g1 a f1.',
    'No hace falta dejar libre ninguna casilla.',
  ],
])('%s, %s: describe el movimiento', (path, view, movement, mustBeFree) => {
  openAt(path);

  show(view);

  expect(screen.getByText(movement)).toBeInTheDocument();
  expect(screen.getByText(mustBeFree)).toBeInTheDocument();
});

test('si la otra torre estorba, no se muestra y se explica por qué', () => {
  // 0 = BBQNNRKR: la otra torre empieza en f1, donde acaba la que enroca.
  openAt('/0');

  show('Enroque corto');

  expect(piecesInRank('1')).toEqual([
    '',
    '',
    '',
    '',
    '',
    'torre blanca',
    'rey blanco',
    '',
  ]);
  expect(
    screen.getByText(
      'La otra torre no se muestra: empieza en f1 y tiene que dejar libre esa casilla antes del enroque.',
    ),
  ).toBeInTheDocument();
});

test('un lector de pantalla anuncia la descripción del enroque', () => {
  openAt('/518');
  const liveRegions = document.querySelectorAll('[aria-live="polite"]');

  show('Enroque corto');

  // La región debe existir antes de recibir el texto para que se anuncie.
  const region = screen
    .getByText('El rey va de e1 a g1 y la torre de h1 a f1.')
    .closest('[aria-live="polite"]');
  expect(Array.from(liveRegions)).toContain(region);
  expect(region).toHaveTextContent('Deben estar libres f1 y g1.');
});

test('al cambiar de posición se vuelve a la vista «Inicial»', async () => {
  openAt('/518');
  show('Enroque corto');

  press('Posición 519');
  expect(screen.getByRole('radio', { name: 'Inicial' })).toBeChecked();
  expect(piecesInRank('2')).toEqual(Array(8).fill('peón blanco'));

  show('Enroque largo');
  window.history.back();
  expect(await screen.findByText('Posición 518')).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Inicial' })).toBeChecked();
});

test('se puede volver a la vista «Inicial» sin cambiar de posición', () => {
  openAt('/518');
  show('Enroque corto');

  show('Inicial');

  expect(piecesInRank('2')).toEqual(Array(8).fill('peón blanco'));
  expect(screen.queryByText(/^El rey/)).not.toBeInTheDocument();
});

test('la orientación se mantiene al cambiar de posición y no pasa a la URL', async () => {
  openAt('/518');
  const entries = window.history.length;

  press('Girar el tablero');
  expect(window.location.href).toBe(new URL('/518', window.origin).href);
  expect(window.history).toHaveLength(entries);

  press('Posición 519');
  expect(screen.getByText('Posición 519')).toBeInTheDocument();
  expect(coordinates()).toEqual({ ranks: '12345678', files: 'hgfedcba' });
  expect(window.location.href).toBe(new URL('/519', window.origin).href);

  window.history.back();
  expect(await screen.findByText('Posición 518')).toBeInTheDocument();
  expect(coordinates()).toEqual({ ranks: '12345678', files: 'hgfedcba' });
});

test('girar el tablero conserva el enroque que se muestra y sus marcas', () => {
  openAt('/518');
  show('Enroque corto');

  press('Girar el tablero');

  expect(screen.getByRole('radio', { name: 'Enroque corto' })).toBeChecked();
  expect(piecesInRank('1')).toEqual([
    '',
    'rey blanco',
    'torre blanca',
    '',
    '',
    '',
    '',
    'torre blanca',
  ]);
  expect(marksInRank('1')).toEqual([
    'h1 origen',
    'g1 destino',
    'f1 destino',
    'e1 origen',
  ]);
});

const FEN_518 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Sustituye el portapapeles, que jsdom no tiene. */
function stubClipboard(writeText: (text: string) => Promise<void>) {
  const spy = vi.fn(writeText);
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, { clipboard: { value: { writeText: spy } } }),
  );
  return spy;
}

test('no muestra la notación ni el FEN', () => {
  openAt('/518');

  expect(document.body).not.toHaveTextContent('RNBQKBNR');
  expect(screen.queryByDisplayValue(FEN_518)).not.toBeInTheDocument();
});

test.each([
  ['Copiar enlace', new URL('/518', window.origin).href, 'Enlace copiado'],
  ['Copiar FEN', FEN_518, 'FEN copiado'],
])('«%s» copia «%s» y lo confirma', async (button, copied, confirmation) => {
  const writeText = stubClipboard(() => Promise.resolve());
  openAt('/518');
  const liveRegions = document.querySelectorAll('[aria-live="polite"]');

  press(button);

  const message = await screen.findByText(confirmation);
  // La región debe existir antes de recibir el texto para que se anuncie.
  expect(Array.from(liveRegions)).toContain(
    message.closest('[aria-live="polite"]'),
  );
  expect(writeText.mock.calls).toEqual([[copied]]);
});

test('viendo un enroque se copian los datos de la posición inicial', async () => {
  const writeText = stubClipboard(() => Promise.resolve());
  openAt('/518');
  show('Enroque corto');

  press('Copiar FEN');

  expect(await screen.findByText('FEN copiado')).toBeInTheDocument();
  expect(writeText).toHaveBeenCalledWith(FEN_518);
});

test('un lector de pantalla vuelve a anunciar la confirmación si se copia lo mismo otra vez', async () => {
  stubClipboard(() => Promise.resolve());
  openAt('/518');
  press('Copiar FEN');
  const first = await screen.findByText('FEN copiado');

  press('Copiar FEN');

  // Solo se anuncia de nuevo si la confirmación se inserta otra vez en el documento.
  await waitFor(() => {
    expect(screen.getByText('FEN copiado')).not.toBe(first);
  });
});

test('la confirmación desaparece al cambiar de posición', async () => {
  stubClipboard(() => Promise.resolve());
  openAt('/518');
  press('Copiar FEN');
  await screen.findByText('FEN copiado');

  press('Posición 519');

  expect(screen.queryByText('FEN copiado')).not.toBeInTheDocument();
});

test('si se cambia de posición antes de terminar de copiar, no se confirma en la nueva', async () => {
  let finish = () => {};
  stubClipboard(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  openAt('/518');
  press('Copiar FEN');
  press('Posición 519');

  await act(async () => {
    finish();
    await Promise.resolve();
  });

  expect(screen.queryByText('FEN copiado')).not.toBeInTheDocument();
});

test.each([
  ['Copiar enlace', 'Enlace', new URL('/518', window.origin).href],
  ['Copiar FEN', 'FEN', FEN_518],
])(
  'si «%s» falla, avisa y deja el texto para seleccionarlo a mano',
  async (button, label, text) => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    openAt('/518');

    press(button);

    const message = await screen.findByText(
      'No se ha podido copiar. Selecciona el texto y cópialo a mano.',
    );
    expect(message.closest('[aria-live="polite"]')).not.toBeNull();
    const field = screen.getByRole<HTMLInputElement>('textbox', {
      name: label,
    });
    expect(field).toHaveValue(text);
    expect(field).toHaveAttribute('readonly');

    fireEvent.focus(field);
    expect([field.selectionStart, field.selectionEnd]).toEqual([
      0,
      text.length,
    ]);
  },
);

test('avisa también si el navegador no tiene portapapeles', async () => {
  // Pasa al abrir la web sin HTTPS.
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, { clipboard: { value: undefined } }),
  );
  openAt('/518');

  press('Copiar FEN');

  expect(await screen.findByRole('textbox', { name: 'FEN' })).toHaveValue(
    FEN_518,
  );
});

test('una copia que termina tarde no borra la confirmación de otra posterior', async () => {
  let finishFirst = () => {};
  const writeText = stubClipboard(() => Promise.resolve());
  writeText.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finishFirst = resolve;
      }),
  );
  openAt('/518');
  press('Copiar FEN');
  press('Posición 519');
  press('Copiar enlace');
  await screen.findByText('Enlace copiado');

  await act(async () => {
    finishFirst();
    await Promise.resolve();
  });

  expect(screen.getByText('Enlace copiado')).toBeInTheDocument();
});
