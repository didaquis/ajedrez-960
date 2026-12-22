/** Inicial inglesa de cada pieza de la primera fila, la que usa la notación. */
export type FirstRankPiece = 'K' | 'Q' | 'R' | 'B' | 'N';

export type Piece = FirstRankPiece | 'P';

export type Color = 'white' | 'black';

const POSITION_COUNT = 960;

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
export function firstRankOf(positionNumber: number): readonly FirstRankPiece[] {
  if (!isPositionNumber(positionNumber)) {
    throw new RangeError(`Invalid position number: ${String(positionNumber)}`);
  }

  const lightBishopSlot = positionNumber % 4;
  const darkBishopSlot = Math.floor(positionNumber / 4) % 4;
  const queenSlot = Math.floor(positionNumber / 16) % 6;
  const knightSlots = KNIGHT_PLACEMENTS[Math.floor(positionNumber / 96)] ?? [];

  // Se construye en orden inverso al de Scharnagl (alfiles, dama, caballos y el
  // resto): al insertar, cada pieza queda en la casilla libre que le corresponde.
  const rank: FirstRankPiece[] = ['R', 'K', 'R'];
  for (const slot of knightSlots) {
    rank.splice(slot, 0, 'N');
  }
  rank.splice(queenSlot, 0, 'Q');

  // Los alfiles van en casillas fijas; insertarlos de izquierda a derecha deja
  // cada uno en la suya.
  const bishopSquares = [2 * lightBishopSlot + 1, 2 * darkBishopSlot].sort(
    (a, b) => a - b,
  );
  for (const square of bishopSquares) {
    rank.splice(square, 0, 'B');
  }

  return rank;
}

export function randomPositionNumber(): number {
  return Math.floor(Math.random() * POSITION_COUNT);
}
