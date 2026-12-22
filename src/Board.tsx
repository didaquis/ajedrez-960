import { useId, useRef } from 'react';
import './Board.css';
import { type Castling, firstRankAfter } from './castling';
import { CastlingArrows } from './CastlingArrows';
import { pieceFilesOf } from './piece-id';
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
import { useSlidingPieces } from './use-sliding-pieces';

/** Filas y columnas en el orden en que se ven, de arriba abajo y de izquierda a derecha. */
const LAYOUTS: Record<
  Color,
  { ranks: readonly number[]; files: readonly BoardFile[] }
> = {
  white: { ranks: [8, 7, 6, 5, 4, 3, 2, 1], files: FILES },
  black: { ranks: [1, 2, 3, 4, 5, 6, 7, 8], files: [...FILES].reverse() },
};

interface PlacedPiece {
  color: Color;
  piece: Piece;
}

type Mark = 'from' | 'to' | 'both';

function pieceAt(
  firstRank: readonly (FirstRankPiece | undefined)[],
  hasPawns: boolean,
  rank: number,
  file: BoardFile,
): PlacedPiece | undefined {
  const color = rank <= 2 ? 'white' : 'black';
  if (rank === 1 || rank === 8) {
    const piece = firstRank[FILES.indexOf(file)];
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
  castling: Castling | undefined;
  /** Bando que queda abajo. */
  orientation: Color;
}

/**
 * Es una tabla para que un lector de pantalla pueda recorrer las casillas y
 * anuncie la coordenada de cada una.
 */
export function Board({ positionNumber, castling, orientation }: BoardProps) {
  const nameId = useId();
  const { ranks, files } = LAYOUTS[orientation];
  const initialRank = firstRankOf(positionNumber);
  const firstRank = castling ? firstRankAfter(castling) : initialRank;

  const tableRef = useRef<HTMLTableElement>(null);
  const pieceFiles = pieceFilesOf(firstRank, castling);
  const pieceIds = new Map(Array.from(pieceFiles, ([id, file]) => [file, id]));
  useSlidingPieces(
    tableRef,
    pieceFiles,
    pieceFilesOf(initialRank, undefined),
    orientation,
  );

  return (
    <div className="board">
      {/* Da nombre a la tabla y, como región activa, anuncia cada giro. */}
      <p id={nameId} className="visually-hidden" aria-live="polite">
        {texts.boardSeenFrom[orientation]}
      </p>
      <table ref={tableRef} aria-labelledby={nameId}>
        {/* Los encabezados van primero en el documento para que se asocien a sus
          columnas; el CSS los coloca debajo del tablero. */}
        <thead>
          <tr>
            <td />
            {files.map((file) => (
              <th key={file} scope="col">
                {file}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ranks.map((rank) => (
            <tr key={rank}>
              <th scope="row">{rank}</th>
              {files.map((file) => {
                const placed = pieceAt(firstRank, !castling, rank, file);
                const mark = castling && markAt(castling, rank, file);
                return (
                  <td key={file}>
                    {placed && (
                      <img
                        src={pieceImages[placed.color][placed.piece]}
                        alt={texts.pieces[placed.color][placed.piece]}
                        data-piece={
                          // Los peones no se mueven.
                          placed.piece === 'P' ? undefined : pieceIds.get(file)
                        }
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
        <CastlingArrows castling={castling} files={files} ranks={ranks} />
      )}
    </div>
  );
}
