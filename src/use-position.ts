import { useEffect, useState } from 'react';
import { type OpenedPosition, openPosition, pathOf } from './position-url';

interface PositionNavigation extends OpenedPosition {
  /** Muestra otra posición y añade una entrada al historial. */
  goTo: (positionNumber: number) => void;
}

/** Posición que se muestra, sincronizada con la URL y el historial del navegador. */
export function usePosition(): PositionNavigation {
  const [opened, setOpened] = useState(() =>
    openPosition(window.location.pathname),
  );

  // Sustituye la entrada del historial en lugar de añadir otra: así «atrás» no
  // vuelve a una URL que llevaría de nuevo a una posición al azar.
  useEffect(() => {
    const path = pathOf(opened.positionNumber);
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path);
    }
  }, [opened]);

  useEffect(() => {
    const showCurrentUrl = () => {
      setOpened(openPosition(window.location.pathname));
    };
    window.addEventListener('popstate', showCurrentUrl);
    return () => {
      window.removeEventListener('popstate', showCurrentUrl);
    };
  }, []);

  const goTo = (positionNumber: number) => {
    // Elegir la que ya se muestra no es un cambio: repetiría la entrada.
    if (positionNumber !== opened.positionNumber) {
      window.history.pushState(null, '', pathOf(positionNumber));
    }
    setOpened({ positionNumber, invalidUrl: false });
  };

  return { ...opened, goTo };
}
