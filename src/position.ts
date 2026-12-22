/** Inicial inglesa de cada pieza, la que usan la notación y el FEN. */
export type Piece = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

export type Color = 'white' | 'black';

export const POSITION_COUNT = 960;

/** Las diez formas de repartir dos caballos en cinco casillas libres, en el orden de Scharnagl. */
const KNIGHT_PLACEMENTS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
] as const;

export function isPositionNumber(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < POSITION_COUNT;
}

/**
 * Piezas de la primera fila de las blancas, de la columna a a la h, según la
 * numeración de Scharnagl.
 */
export function firstRankOf(positionNumber: number): readonly Piece[] {
  if (!isPositionNumber(positionNumber)) {
    throw new RangeError(`Invalid position number: ${String(positionNumber)}`);
  }

  const lightBishop = positionNumber % 4;
  const darkBishop = Math.floor(positionNumber / 4) % 4;
  const queen = Math.floor(positionNumber / 16) % 6;
  const knights = KNIGHT_PLACEMENTS[Math.floor(positionNumber / 96)] ?? [];

  // Se construye en orden inverso al de Scharnagl (alfiles, dama, caballos y el
  // resto): al insertar, cada pieza queda en la casilla libre que le corresponde.
  const rank: Piece[] = ['R', 'K', 'R'];
  for (const knight of knights) {
    rank.splice(knight, 0, 'N');
  }
  rank.splice(queen, 0, 'Q');

  // Los alfiles van en casillas fijas; insertarlos de izquierda a derecha deja
  // cada uno en la suya.
  const bishops = [2 * lightBishop + 1, 2 * darkBishop].sort((a, b) => a - b);
  for (const bishop of bishops) {
    rank.splice(bishop, 0, 'B');
  }

  return rank;
}

export function randomPositionNumber(): number {
  return Math.floor(Math.random() * POSITION_COUNT);
}
