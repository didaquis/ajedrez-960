import { useId } from 'react';
import type { Castling, Move } from './castling';
import type { BoardFile } from './position';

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
    const startX = files.indexOf(from) + 0.5 + shift;
    const endX = files.indexOf(to) + 0.5 + shift;
    return `M ${String(startX)} ${String(edge)} V ${String(turn)} H ${String(endX)} V ${String(edge)}`;
  };

  return (
    <svg className="castling-arrows" viewBox="0 0 8 8" aria-hidden="true">
      <defs>
        <marker
          id={arrowheadId}
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerWidth="4"
          markerHeight="4"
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
