import type { Castling } from './castling';
import { texts } from './texts';

/** Explica un enroque con palabras; sin enroque, deja vacía la región activa. */
export function CastlingDescription({
  castling,
}: {
  castling: Castling | undefined;
}) {
  return (
    <>
      {/* La región activa está siempre en el documento: un lector de pantalla
          solo anuncia los cambios de una región que ya existía. */}
      <div aria-live="polite" aria-atomic="true">
        {castling && (
          <>
            <p>{texts.castling.movement(castling)}</p>
            <p>{texts.castling.mustBeFree(castling.mustBeFree)}</p>
            <p>{texts.castling.blackDoesTheSame}</p>
            {castling.blockingRook && (
              <p>{texts.castling.blockingRook(castling.blockingRook)}</p>
            )}
          </>
        )}
      </div>
      {castling && (
        <>
          <p>{texts.castling.hiddenPieces}</p>
          <p>{texts.castling.legend}</p>
        </>
      )}
    </>
  );
}
