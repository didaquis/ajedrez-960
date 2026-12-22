import { useEffect, useState } from 'react';
import { Board } from './Board';
import { openPosition, pathOf } from './position-url';
import { texts } from './texts';

export function App() {
  const [{ positionNumber, invalidUrl }] = useState(() =>
    openPosition(window.location.pathname),
  );

  // Sustituye la entrada del historial en lugar de añadir otra: así «atrás» no
  // vuelve a una URL que llevaría de nuevo a una posición al azar.
  useEffect(() => {
    const path = pathOf(positionNumber);
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path);
    }
  }, [positionNumber]);

  return (
    <>
      <title>{texts.appName}</title>
      <main>
        <h1>{texts.appName}</h1>
        {invalidUrl && <p role="status">{texts.invalidUrl}</p>}
        <h2>{texts.position(positionNumber)}</h2>
        <Board positionNumber={positionNumber} />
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
