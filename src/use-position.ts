import { useEffect, useState } from 'react';
import { pathOf, positionNumberAt } from './position-url';

interface PositionNavigation {
  /** `undefined` si la URL no corresponde a ninguna posición. */
  positionNumber: number | undefined;
  /** Muestra otra posición y añade una entrada al historial. */
  goTo: (positionNumber: number) => void;
}

/** Posición que se muestra, sincronizada con la URL y el historial del navegador. */
export function usePosition(): PositionNavigation {
  const [positionNumber, setPositionNumber] = useState(() =>
    positionNumberAt(window.location.pathname),
  );

  // Sustituye la entrada del historial en lugar de añadir otra: así «atrás» no
  // vuelve a una URL que llevaría de nuevo a una posición al azar. Una URL no
  // válida se conserva.
  useEffect(() => {
    if (positionNumber === undefined) {
      return;
    }
    const path = pathOf(positionNumber);
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path);
    }
  }, [positionNumber]);

  useEffect(() => {
    const showCurrentUrl = () => {
      setPositionNumber(positionNumberAt(window.location.pathname));
    };
    window.addEventListener('popstate', showCurrentUrl);
    return () => {
      window.removeEventListener('popstate', showCurrentUrl);
    };
  }, []);

  const goTo = (picked: number) => {
    // Elegir la que ya se muestra no es un cambio: repetiría la entrada.
    if (picked !== positionNumber) {
      window.history.pushState(null, '', pathOf(picked));
    }
    setPositionNumber(picked);
  };

  return { positionNumber, goTo };
}
