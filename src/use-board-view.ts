import { useState } from 'react';
import type { CastlingSide } from './castling';

/** Lo que se ve en el tablero: la posición inicial o el resultado de un enroque. */
export type BoardView = 'initial' | CastlingSide;

export const VIEWS: readonly BoardView[] = ['initial', 'short', 'long'];

/** Vista elegida. Al cambiar de posición, también con «atrás», vuelve a la inicial. */
export function useBoardView(positionNumber: number) {
  const [view, setView] = useState<BoardView>('initial');

  const [shownPositionNumber, setShownPositionNumber] =
    useState(positionNumber);
  if (positionNumber !== shownPositionNumber) {
    setShownPositionNumber(positionNumber);
    setView('initial');
  }

  return [view, setView] as const;
}
