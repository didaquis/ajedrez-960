import type { Color, Piece } from '../position';
import blackBishop from './black-bishop.svg';
import blackKing from './black-king.svg';
import blackKnight from './black-knight.svg';
import blackPawn from './black-pawn.svg';
import blackQueen from './black-queen.svg';
import blackRook from './black-rook.svg';
import whiteBishop from './white-bishop.svg';
import whiteKing from './white-king.svg';
import whiteKnight from './white-knight.svg';
import whitePawn from './white-pawn.svg';
import whiteQueen from './white-queen.svg';
import whiteRook from './white-rook.svg';

/** Juego de piezas de Colin M.L. Burnett. Licencia en `public/licencia-piezas.txt`. */
export const pieceImages: Record<Color, Record<Piece, string>> = {
  white: {
    K: whiteKing,
    Q: whiteQueen,
    R: whiteRook,
    B: whiteBishop,
    N: whiteKnight,
    P: whitePawn,
  },
  black: {
    K: blackKing,
    Q: blackQueen,
    R: blackRook,
    B: blackBishop,
    N: blackKnight,
    P: blackPawn,
  },
};
