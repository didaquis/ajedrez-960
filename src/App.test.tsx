import { fireEvent, render, screen, within } from '@testing-library/react';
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

test('el tablero se ve desde las blancas, con coordenadas', () => {
  openAt('/518');

  const board = screen.getByRole('table', {
    name: 'Tablero visto desde las blancas',
  });
  const headers = (role: 'rowheader' | 'columnheader') =>
    within(board)
      .getAllByRole(role)
      .map((header) => header.textContent);

  expect(headers('rowheader').join('')).toBe('87654321');
  expect(headers('columnheader').join('')).toBe('abcdefgh');
});

test('/ muestra una posición al azar, sin aviso, y la pone en la URL', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const entries = window.history.length;

  openAt('/');

  expect(screen.getByText('Posición 0')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/0');
  expect(window.history).toHaveLength(entries);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test.each(['/1200', '/960', '/-1', '/abc', '/5.5', '/0518', '/518/abc'])(
  '%s no es válida: avisa y muestra una posición al azar',
  (path) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    openAt(path);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Esa dirección no corresponde a ninguna posición. Te mostramos una al azar.',
    );
    expect(screen.getByText('Posición 0')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/0');
  },
);

test('/518/ equivale a /518', () => {
  openAt('/518/');

  expect(screen.getByText('Posición 518')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/518');
});

test('reconoce la autoría de las piezas y enlaza su licencia', () => {
  openAt('/518');

  expect(screen.getByText(/Colin M\.L\. Burnett/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'licencia BSD' })).toHaveAttribute(
    'href',
    '/licencia-piezas.txt',
  );
});

test.each([
  ['Siguiente', '/518', 519],
  ['Siguiente', '/959', 0],
  ['Anterior', '/518', 517],
  ['Anterior', '/0', 959],
])('«%s» desde %s lleva a la posición %i', (button, path, expected) => {
  openAt(path);
  const entries = window.history.length;

  press(button);

  expect(screen.getByText(`Posición ${String(expected)}`)).toBeInTheDocument();
  expect(window.location.pathname).toBe(`/${String(expected)}`);
  expect(window.history).toHaveLength(entries + 1);
});

test('«Sortear» muestra otra posición y la pone en la URL', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  openAt('/0');

  press('Sortear');

  expect(screen.getByText('Posición 1')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/1');
});

test('«atrás» vuelve a la posición anterior', async () => {
  openAt('/518');
  press('Siguiente');
  press('Siguiente');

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

test('el aviso de dirección no válida desaparece al cambiar de posición', () => {
  openAt('/abc');

  press('Siguiente');

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('un lector de pantalla anuncia la nueva posición completa', () => {
  openAt('/518');
  const heading = screen.getByRole('heading', { level: 2 });

  press('Siguiente');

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
  return screen.getByRole('textbox', { name: 'Número de posición' });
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

  press('Siguiente');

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
