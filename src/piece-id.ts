import type { Castling } from './castling';
import { type BoardFile, FILES, type FirstRankPiece } from './position';

/**
 * Identifica una pieza de la primera fila aunque cambie de casilla. Las dos
 * torres, alfiles o caballos se distinguen por su orden en la posición inicial.
 */
export type PieceId = `${FirstRankPiece}${'1' | '2'}`;

/** Columna de cada pieza de la primera fila. */
export type PieceFiles = ReadonlyMap<PieceId, BoardFile>;

/**
 * Sitúa cada pieza de la primera fila que se muestra. Tras un enroque, la torre
 * conserva su identificador aunque falte la otra.
 */
export function pieceFilesOf(
  firstRank: readonly (FirstRankPiece | undefined)[],
  castling: Castling | undefined,
): PieceFiles {
  const isSecond = (piece: FirstRankPiece, file: BoardFile) => {
    if (castling && piece === 'R') {
      const { king, rook } = castling;
      const castlesWithSecond = rook.from > king.from;
      return (file === rook.to) === castlesWithSecond;
    }
    return firstRank.indexOf(piece) < FILES.indexOf(file);
  };

  const files = new Map<PieceId, BoardFile>();
  FILES.forEach((file, index) => {
    const piece = firstRank[index];
    if (piece) {
      files.set(`${piece}${isSecond(piece, file) ? '2' : '1'}`, file);
    }
  });
  return files;
}
