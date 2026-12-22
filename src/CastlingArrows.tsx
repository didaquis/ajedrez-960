import { useId } from 'react';
import type { Castling, Move } from './castling';
import type { BoardFile } from './position';

/**
 * Lado de una casilla en el lienzo. Con medidas mucho más pequeñas, Safari en
 * iOS pierde precisión y dibuja las líneas finas y torcidas.
 */
const SQUARE = 100;

const toCanvas = (squares: number) => String(Math.round(squares * SQUARE));

/**
 * Largo de la punta, en casillas. La línea acaba en su base: si llegara al
 * extremo, que es más fino que ella, asomaría por los lados.
 */
const ARROWHEAD_LENGTH = 0.32;

/** Medidas en casillas. */
const ARROW_SHAPES = {
  // El rey y la torre van a distinta altura y algo desplazados para que sus
  // flechas no se tapen, ni siquiera cuando intercambian sus casillas.
  king: { height: 1.1, shift: -0.15 },
  rook: { height: 0.55, shift: 0.15 },
} as const;

interface CastlingArrowsProps {
  castling: Castling;
  /** Columnas y filas en el orden en que se ven, de izquierda a derecha y de arriba abajo. */
  files: readonly BoardFile[];
  ranks: readonly number[];
}

/**
 * Recorrido del rey (línea continua) y de la torre (discontinua) en ambos
 * bandos. Es un refuerzo visual: el texto ya describe el movimiento.
 */
export function CastlingArrows({
  castling,
  files,
  ranks,
}: CastlingArrowsProps) {
  const arrowheadId = useId();

  /** Sale de la casilla hacia el centro del tablero, avanza y vuelve a la fila. */
  const pathOfMove = (
    { from, to }: Move,
    { height, shift }: { height: number; shift: number },
    rank: number,
  ) => {
    const row = ranks.indexOf(rank);
    const isTopRow = row === 0;
    const edge = isTopRow ? row + 1 : row;
    const turn = isTopRow ? edge + height : edge - height;
    const arrowBase = isTopRow
      ? edge + ARROWHEAD_LENGTH
      : edge - ARROWHEAD_LENGTH;
    const startX = files.indexOf(from) + 0.5 + shift;
    const endX = files.indexOf(to) + 0.5 + shift;
    return `M ${toCanvas(startX)} ${toCanvas(edge)} V ${toCanvas(turn)} H ${toCanvas(endX)} V ${toCanvas(arrowBase)}`;
  };

  return (
    <svg
      className="castling-arrows"
      viewBox={`0 0 ${toCanvas(8)} ${toCanvas(8)}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={arrowheadId}
          viewBox="0 0 10 10"
          refX="0"
          refY="5"
          markerUnits="userSpaceOnUse"
          markerWidth={toCanvas(ARROWHEAD_LENGTH)}
          markerHeight={toCanvas(ARROWHEAD_LENGTH)}
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" />
        </marker>
      </defs>
      {[1, 8].flatMap((rank) =>
        (['king', 'rook'] as const)
          .filter((piece) => castling[piece].from !== castling[piece].to)
          .map((piece) => (
            <path
              key={`${piece}${String(rank)}`}
              className={`castling-arrow castling-arrow-${piece}`}
              d={pathOfMove(castling[piece], ARROW_SHAPES[piece], rank)}
              markerEnd={`url(#${arrowheadId})`}
            />
          )),
      )}
    </svg>
  );
}
