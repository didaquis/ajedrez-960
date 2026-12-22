import { Board } from './Board';
import { PositionPicker } from './PositionPicker';
import { texts } from './texts';
import { usePosition } from './use-position';

export function App() {
  const { positionNumber, invalidUrl, goTo } = usePosition();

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
        <Board positionNumber={positionNumber} />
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
