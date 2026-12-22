import './Board.css';
import {
  type Castling,
  type CastlingSide,
  castlingOf,
  firstRankAfterCastling,
} from './castling';
import { CastlingArrows } from './CastlingArrows';
import { pieceImages } from './pieces';
import {
  type BoardFile,
  type Color,
  FILES,
  type FirstRankPiece,
  firstRankOf,
  type Piece,
} from './position';
import { texts } from './texts';

const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

interface PlacedPiece {
  color: Color;
  piece: Piece;
}

type Mark = 'from' | 'to' | 'both';

function pieceAt(
  firstRank: readonly (FirstRankPiece | undefined)[],
  hasPawns: boolean,
  rank: number,
  fileIndex: number,
): PlacedPiece | undefined {
  const color = rank <= 2 ? 'white' : 'black';
  if (rank === 1 || rank === 8) {
    const piece = firstRank[fileIndex];
    return piece && { color, piece };
  }
  if (hasPawns && (rank === 2 || rank === 7)) {
    return { color, piece: 'P' };
  }
  return undefined;
}

function markAt(
  { king, rook }: Castling,
  rank: number,
  file: BoardFile,
): Mark | undefined {
  if (rank !== 1 && rank !== 8) {
    return undefined;
  }
  const isFrom = file === king.from || file === rook.from;
  const isTo = file === king.to || file === rook.to;
  if (isFrom && isTo) {
    return 'both';
  }
  if (isFrom) {
    return 'from';
  }
  return isTo ? 'to' : undefined;
}

interface BoardProps {
  positionNumber: number;
  /** Enroque cuyo resultado se muestra; sin él, se ve la posición inicial. */
  castlingSide: CastlingSide | undefined;
}

/**
 * Es una tabla para que un lector de pantalla pueda recorrer las casillas y
 * anuncie la coordenada de cada una.
 */
export function Board({ positionNumber, castlingSide }: BoardProps) {
  const castling = castlingSide && castlingOf(positionNumber, castlingSide);
  const firstRank = castlingSide
    ? firstRankAfterCastling(positionNumber, castlingSide)
    : firstRankOf(positionNumber);

  return (
    <div className="board">
      <table aria-label={texts.boardFromWhite}>
        {/* Los encabezados van primero en el documento para que se asocien a sus
          columnas; el CSS los coloca debajo del tablero. */}
        <thead>
          <tr>
            <td />
            {FILES.map((file) => (
              <th key={file} scope="col">
                {file}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RANKS.map((rank) => (
            <tr key={rank}>
              <th scope="row">{rank}</th>
              {FILES.map((file, fileIndex) => {
                const placed = pieceAt(firstRank, !castling, rank, fileIndex);
                const mark = castling && markAt(castling, rank, file);
                return (
                  <td key={file}>
                    {placed && (
                      <img
                        src={pieceImages[placed.color][placed.piece]}
                        alt={texts.pieces[placed.color][placed.piece]}
                      />
                    )}
                    {mark && (
                      <span className={`mark mark-${mark}`}>
                        <span className="visually-hidden">
                          {texts.marks[mark]}
                        </span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {castling && (
        <CastlingArrows castling={castling} files={FILES} ranks={RANKS} />
      )}
    </div>
  );
}
