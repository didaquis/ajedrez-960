import {
  drawPositionNumber,
  nextPositionNumber,
  previousPositionNumber,
} from './position';
import { PositionForm } from './PositionForm';
import { texts } from './texts';

interface PositionPickerProps {
  positionNumber: number;
  onPick: (positionNumber: number) => void;
}

interface StepButtonProps {
  direction: 'previous' | 'next';
  /** Número de la posición a la que lleva. */
  target: number;
  onPick: (positionNumber: number) => void;
}

/**
 * Botón para pasar a la posición contigua. Muestra su número: junto a
 * «Sortear», «Anterior» se entendería como volver a la que se veía antes.
 */
function StepButton({ direction, target, onPick }: StepButtonProps) {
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

/** Controles para cambiar de posición. */
export function PositionPicker({
  positionNumber,
  onPick,
}: PositionPickerProps) {
  return (
    <div className="position-picker">
      <div className="position-steps">
        <StepButton
          direction="previous"
          target={previousPositionNumber(positionNumber)}
          onPick={onPick}
        />
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            onPick(drawPositionNumber(positionNumber));
          }}
        >
          {texts.drawPosition}
        </button>
        <StepButton
          direction="next"
          target={nextPositionNumber(positionNumber)}
          onPick={onPick}
        />
      </div>
      <PositionForm positionNumber={positionNumber} onPick={onPick} />
    </div>
  );
}
