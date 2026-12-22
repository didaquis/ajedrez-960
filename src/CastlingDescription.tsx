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
      <div
        className="castling-description"
        aria-live="polite"
        aria-atomic="true"
      >
        {castling && (
          <>
            <p>{texts.castling.movement(castling)}</p>
            <p>{texts.castling.mustBeFree(castling.mustBeFree)}</p>
            <p>{texts.castling.blackDoesTheSame}</p>
            <p>{texts.castling.hiddenPieces}</p>
            {castling.isOtherRookInTheWay && (
              <p>{texts.castling.otherRookInTheWay(castling.otherRook)}</p>
            )}
          </>
        )}
      </div>
      {castling && <p className="castling-legend">{texts.castling.legend}</p>}
    </>
  );
}
