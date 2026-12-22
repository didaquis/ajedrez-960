import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { PieceFiles, PieceId } from './piece-id';
import type { Color } from './position';

const SLIDE = { duration: 250, easing: 'ease-in-out' } as const;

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
 * Cada imagen se reconoce por `data-piece`; las dos de un mismo identificador,
 * una por bando, se mueven a la vez.
 */
export function useSlidingPieces(
  board: RefObject<HTMLElement | null>,
  files: PieceFiles,
  orientation: Color,
) {
  const shown = useRef({ files, orientation });
  const slides = useRef(new Map<PieceId, Slide>());

  // Antes de pintar, para que las piezas no se vean un instante en su destino.
  useLayoutEffect(() => {
    const previous = shown.current;
    shown.current = { files, orientation };
    const isFlipped = orientation !== previous.orientation;

    // Primero se retiran todas las animaciones que ya no valen: React reutiliza
    // las imágenes, y la de una pieza puede ser ahora la de otra.
    const starts = new Map(previous.files);
    for (const [id, slide] of slides.current) {
      if (isFlipped || files.get(id) !== slide.to) {
        starts.set(id, shownFile(slide));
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
    for (const [id, to] of files) {
      const from = starts.get(id);
      if (from === undefined || to === previous.files.get(id)) {
        continue;
      }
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
