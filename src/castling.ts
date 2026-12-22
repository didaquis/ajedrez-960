import {
  type BoardFile,
  FILES,
  type FirstRankPiece,
  firstRankOf,
} from './position';

export type CastlingSide = 'short' | 'long';

export interface Move {
  from: BoardFile;
  /** Igual que `from` si la pieza ya está en su destino. */
  to: BoardFile;
}

/** Un enroque, por columnas: es igual en la fila 1 de las blancas y en la 8 de las negras. */
export interface Castling {
  king: Move;
  rook: Move;
  /** Casillas de ambos recorridos, sin contar las que ocupan el rey y la torre. */
  mustBeFree: readonly BoardFile[];
  /** Columna de la otra torre, si empieza en una casilla que debe estar libre. */
  blockingRook: BoardFile | undefined;
}

const DESTINATIONS = {
  short: { king: 'g', rook: 'f' },
  long: { king: 'c', rook: 'd' },
} as const;

function fileOf(index: number): BoardFile {
  const file = FILES[index];
  if (!file) {
    throw new RangeError(`Invalid file index: ${String(index)}`);
  }
  return file;
}

function isOnPath({ from, to }: Move, file: BoardFile): boolean {
  // Las columnas se comparan por orden alfabético.
  return from < to ? file >= from && file <= to : file >= to && file <= from;
}

export function castlingOf(
  positionNumber: number,
  side: CastlingSide,
): Castling {
  const firstRank = firstRankOf(positionNumber);
  // El rey está siempre entre las dos torres.
  const leftRook = fileOf(firstRank.indexOf('R'));
  const rightRook = fileOf(firstRank.lastIndexOf('R'));
  const [castlingRook, otherRook] =
    side === 'short' ? [rightRook, leftRook] : [leftRook, rightRook];

  const king: Move = {
    from: fileOf(firstRank.indexOf('K')),
    to: DESTINATIONS[side].king,
  };
  const rook: Move = { from: castlingRook, to: DESTINATIONS[side].rook };
  const mustBeFree = FILES.filter(
    (file) =>
      (isOnPath(king, file) || isOnPath(rook, file)) &&
      file !== king.from &&
      file !== rook.from,
  );

  return {
    king,
    rook,
    mustBeFree,
    blockingRook: mustBeFree.includes(otherRook) ? otherRook : undefined,
  };
}

/**
 * Rey y torres en la primera fila después del enroque; las demás piezas se
 * omiten. La otra torre sigue en su casilla inicial, salvo que esta deba estar
 * libre: entonces también se omite, porque habrá tenido que moverse antes.
 */
export function firstRankAfterCastling(
  positionNumber: number,
  side: CastlingSide,
): readonly (FirstRankPiece | undefined)[] {
  const { king, rook, blockingRook } = castlingOf(positionNumber, side);
  const firstRank = firstRankOf(positionNumber);

  return FILES.map((file, index) => {
    if (file === king.to) {
      return 'K';
    }
    if (file === rook.to) {
      return 'R';
    }
    const isOtherRook =
      firstRank[index] === 'R' && file !== rook.from && file !== blockingRook;
    return isOtherRook ? 'R' : undefined;
  });
}
