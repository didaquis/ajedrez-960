import { texts } from './texts';

interface StepButtonProps {
  direction: 'previous' | 'next';
  /** Número de la posición a la que lleva. */
  target: number;
  onPick: (positionNumber: number) => void;
}

/**
 * Botón para pasar a la posición contigua. Muestra su número: «Anterior» se
 * entendería como volver a la que se veía antes.
 */
export function StepButton({ direction, target, onPick }: StepButtonProps) {
  return (
    <button
      className="button button-step"
      type="button"
      aria-label={texts.position(target)}
      onClick={() => {
        onPick(target);
      }}
    >
      {direction === 'previous' && (
        <svg viewBox="0 0 10 24" aria-hidden="true">
          <path d="M8 6l-6 6 6 6" />
        </svg>
      )}
      {target}
      {direction === 'next' && (
        <svg viewBox="0 0 10 24" aria-hidden="true">
          <path d="M2 6l6 6-6 6" />
        </svg>
      )}
    </button>
  );
}
