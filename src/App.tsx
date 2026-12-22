import { useEffect, useRef } from 'react';
import './tokens.css';
import './App.css';
import './controls.css';
import { NotFoundPage } from './NotFoundPage';
import { PositionPage } from './PositionPage';
import { usePosition } from './use-position';

export function App() {
  const { positionNumber, goTo } = usePosition();
  const isFound = positionNumber !== undefined;

  // Al pasar de una página a otra, el control que tenía el foco desaparece. El
  // foco va al titular de la nueva, y así un lector de pantalla lo lee. En la
  // primera carga no se mueve.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasFound = useRef(isFound);
  useEffect(() => {
    if (wasFound.current !== isFound) {
      wasFound.current = isFound;
      headingRef.current?.focus();
    }
  }, [isFound]);

  return isFound ? (
    <PositionPage
      positionNumber={positionNumber}
      headingRef={headingRef}
      onPick={goTo}
    />
  ) : (
    <NotFoundPage headingRef={headingRef} onPick={goTo} />
  );
}
