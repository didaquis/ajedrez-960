import { Board } from './Board';
import { castlingOf } from './castling';
import { CastlingDescription } from './CastlingDescription';
import { PositionPicker } from './PositionPicker';
import { texts } from './texts';
import { useBoardView } from './use-board-view';
import { usePosition } from './use-position';
import { ViewPicker } from './ViewPicker';

export function App() {
  const { positionNumber, invalidUrl, goTo } = usePosition();
  const [view, setView] = useBoardView(positionNumber);
  const castlingSide = view === 'initial' ? undefined : view;

  return (
    <>
      <title>{texts.appName}</title>
      <main>
        <h1>{texts.appName}</h1>
        {invalidUrl && <p role="status">{texts.invalidUrl}</p>}
        {/* Región activa para que un lector de pantalla anuncie cada cambio. */}
        <h2 aria-live="polite" aria-atomic="true">
          {texts.position(positionNumber)}
        </h2>
        <Board positionNumber={positionNumber} castlingSide={castlingSide} />
        <ViewPicker view={view} onPick={setView} />
        <CastlingDescription
          castling={castlingSide && castlingOf(positionNumber, castlingSide)}
        />
        <PositionPicker positionNumber={positionNumber} onPick={goTo} />
      </main>
      <footer>
        <p>
          {texts.piecesCredit}{' '}
          <a href="/licencia-piezas.txt">{texts.piecesLicense}</a>
        </p>
      </footer>
    </>
  );
}
