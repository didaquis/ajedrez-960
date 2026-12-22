import { type RefObject, useState } from 'react';
import { Board } from './Board';
import { castlingOf } from './castling';
import { CastlingDescription } from './CastlingDescription';
import { FlipButton } from './FlipButton';
import type { Color } from './position';
import { PositionData } from './PositionData';
import { PositionPicker } from './PositionPicker';
import { texts } from './texts';
import { useBoardView } from './use-board-view';
import { ViewPicker } from './ViewPicker';

interface PositionPageProps {
  positionNumber: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPick: (positionNumber: number) => void;
}

/** Una posición: el tablero, sus datos y los controles. */
export function PositionPage({
  positionNumber,
  headingRef,
  onPick,
}: PositionPageProps) {
  const [view, setView] = useBoardView(positionNumber);
  const [orientation, setOrientation] = useState<Color>('white');
  const castling =
    view === 'initial' ? undefined : castlingOf(positionNumber, view);

  return (
    <>
      <title>{texts.appName}</title>
      <main className="layout">
        <h1 className="app-name">{texts.appName}</h1>
        {/* Región activa para que un lector de pantalla anuncie cada cambio. */}
        <h2
          className="position"
          ref={headingRef}
          tabIndex={-1}
          aria-live="polite"
          aria-atomic="true"
        >
          {texts.position(positionNumber)}
        </h2>
        <Board
          positionNumber={positionNumber}
          castling={castling}
          orientation={orientation}
        />
        <div className="controls">
          <PositionPicker positionNumber={positionNumber} onPick={onPick} />
          <div>
            <div className="board-options">
              <ViewPicker view={view} onPick={setView} />
              <FlipButton
                onFlip={() => {
                  setOrientation(orientation === 'white' ? 'black' : 'white');
                }}
              />
            </div>
            <CastlingDescription castling={castling} />
          </div>
          <PositionData positionNumber={positionNumber} />
        </div>
      </main>
      <footer className="credits">
        <p>
          {texts.piecesCredit}{' '}
          <a href="/licencia-piezas.txt">{texts.piecesLicense}</a>
        </p>
      </footer>
    </>
  );
}
