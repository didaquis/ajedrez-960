import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { PieceFiles, PieceId } from './piece-id';
import { type Color, FILES } from './position';

const SLIDE = { duration: 250, easing: 'ease-in-out' } as const;

/** Las columnas se cuentan de 0 a 7, vistas desde las blancas. */
interface Slide {
  from: number;
  to: number;
  /** Una por bando. */
  animations: readonly Animation[];
}

/** Columna, quizá fraccionaria, en la que se ve ahora una pieza deslizándose. */
function shownFile({ from, to, animations }: Slide): number {
  // Al terminar, el progreso es nulo.
  const progress = animations[0]?.effect?.getComputedTiming().progress ?? 1;
  return from + (to - from) * progress;
}

/**
 * Desliza a su nueva casilla las piezas que han cambiado de columna. El tablero
 * ya está en su estado final: la animación solo lo disimula mientras dura, así
 * que interrumpirla nunca lo deja a medias.
 *
 * Una pieza que no se veía sale de su casilla en la posición inicial
 * (`initialFiles`): es el caso de la torre que un enroque oculta y el otro mueve.
 *
 * Cada imagen se reconoce por `data-piece`; las dos de un mismo identificador,
 * una por bando, se mueven a la vez.
 */
export function useSlidingPieces(
  board: RefObject<HTMLElement | null>,
  pieceFiles: PieceFiles,
  initialFiles: PieceFiles,
  orientation: Color,
) {
  const shown = useRef({ pieceFiles, orientation });
  const slides = useRef(new Map<PieceId, Slide>());

  // Antes de pintar, para que las piezas no se vean un instante en su destino.
  useLayoutEffect(() => {
    const previous = shown.current;
    shown.current = { pieceFiles, orientation };
    const isFlipped = orientation !== previous.orientation;

    // Primero se retiran todas las animaciones que ya no valen: React reutiliza
    // las imágenes, y la de una pieza puede ser ahora la de otra.
    const interruptedAt = new Map<PieceId, number>();
    for (const [id, slide] of slides.current) {
      if (isFlipped || pieceFiles.get(id) !== FILES[slide.to]) {
        interruptedAt.set(id, shownFile(slide));
        slide.animations.forEach((animation) => {
          animation.cancel();
        });
        slides.current.delete(id);
      }
    }

    if (
      isFlipped ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const direction = orientation === 'white' ? 1 : -1;
    for (const [id, file] of pieceFiles) {
      const previousFile = previous.pieceFiles.get(id) ?? initialFiles.get(id);
      if (!previousFile || previousFile === file) {
        continue;
      }
      const from = interruptedAt.get(id) ?? FILES.indexOf(previousFile);
      const to = FILES.indexOf(file);
      // La imagen mide lo mismo que la casilla.
      const offset = (from - to) * direction * 100;
      const images =
        board.current?.querySelectorAll(`[data-piece="${id}"]`) ?? [];
      const animations = Array.from(images, (image) =>
        image.animate(
          { transform: [`translateX(${String(offset)}%)`, 'none'] },
          SLIDE,
        ),
      );
      slides.current.set(id, { from, to, animations });
    }
  });
}
