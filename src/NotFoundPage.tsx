import { type RefObject, useEffect } from 'react';
import { randomPositionNumber } from './position';
import { PositionForm } from './PositionForm';
import { texts } from './texts';

interface NotFoundPageProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPick: (positionNumber: number) => void;
}

/** Página 404: la URL no corresponde a ninguna posición. */
export function NotFoundPage({ headingRef, onPick }: NotFoundPageProps) {
  // El título está en el HTML servido. Un `<title>` aquí añadiría otro, y el
  // navegador solo hace caso del primero.
  useEffect(() => {
    document.title = texts.notFound.pageTitle;
    return () => {
      document.title = texts.page.title;
    };
  }, []);

  return (
    <main className="not-found">
      <h1 className="app-name">{texts.appName}</h1>
      <h2 className="not-found-heading" ref={headingRef} tabIndex={-1}>
        {texts.notFound.heading}
      </h2>
      <p>{texts.notFound.validNumbers}</p>
      <button
        className="button button-primary"
        type="button"
        onClick={() => {
          onPick(randomPositionNumber());
        }}
      >
        {texts.drawPosition}
      </button>
      <PositionForm onPick={onPick} />
    </main>
  );
}
