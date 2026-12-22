import './Board.css';
import { pieceImages } from './pieces';
import {
  type Color,
  type FirstRankPiece,
  firstRankOf,
  type Piece,
} from './position';
import { texts } from './texts';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

interface PlacedPiece {
  color: Color;
  piece: Piece;
}

function pieceAt(
  firstRank: readonly FirstRankPiece[],
  rank: number,
  fileIndex: number,
): PlacedPiece | undefined {
  if (rank > 2 && rank < 7) {
    return undefined;
  }
  const color = rank <= 2 ? 'white' : 'black';
  const piece = rank === 2 || rank === 7 ? 'P' : firstRank[fileIndex];
  return piece && { color, piece };
}

/**
 * Es una tabla para que un lector de pantalla pueda recorrer las casillas y
 * anuncie la coordenada de cada una.
 */
export function Board({ positionNumber }: { positionNumber: number }) {
  const firstRank = firstRankOf(positionNumber);

  return (
    <table className="board" aria-label={texts.boardFromWhite}>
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
              const placed = pieceAt(firstRank, rank, fileIndex);
              return (
                <td key={file}>
                  {placed && (
                    <img
                      src={pieceImages[placed.color][placed.piece]}
                      alt={texts.pieces[placed.color][placed.piece]}
                    />
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
