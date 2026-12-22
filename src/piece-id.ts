import type { Castling } from './castling';
import { FILES, type FirstRankPiece } from './position';

/**
 * Identifica una pieza de la primera fila aunque cambie de casilla. Las dos
 * torres, alfiles o caballos se distinguen por su orden en la posición inicial.
 */
export type PieceId = `${FirstRankPiece}${'1' | '2'}`;

/** Columna de cada pieza de la primera fila, de 0 a 7 vistas desde las blancas. */
export type PieceFiles = ReadonlyMap<PieceId, number>;

/**
 * Sitúa cada pieza de la primera fila que se muestra. Tras un enroque, la torre
 * conserva su identificador aunque falte la otra.
 */
export function pieceFilesOf(
  firstRank: readonly (FirstRankPiece | undefined)[],
  castling: Castling | undefined,
): PieceFiles {
  const isSecond = (piece: FirstRankPiece, index: number) => {
    if (castling && piece === 'R') {
      const { king, rook } = castling;
      const castlesWithSecond = rook.from > king.from;
      return (FILES[index] === rook.to) === castlesWithSecond;
    }
    return firstRank.indexOf(piece) < index;
  };

  const files = new Map<PieceId, number>();
  firstRank.forEach((piece, index) => {
    if (piece) {
      files.set(`${piece}${isSecond(piece, index) ? '2' : '1'}`, index);
    }
  });
  return files;
}
