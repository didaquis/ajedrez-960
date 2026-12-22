import { render, screen, within } from '@testing-library/react';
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
