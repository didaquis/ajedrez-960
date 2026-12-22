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

/** Controles para cambiar de posición. */
export function PositionPicker({
  positionNumber,
  onPick,
}: PositionPickerProps) {
  return (
    <div className="position-picker">
      <div className="position-steps">
        <button
          className="button"
          type="button"
          onClick={() => {
            onPick(previousPositionNumber(positionNumber));
          }}
        >
          {texts.previousPosition}
        </button>
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            onPick(drawPositionNumber(positionNumber));
          }}
        >
          {texts.drawPosition}
        </button>
        <button
          className="button"
          type="button"
          onClick={() => {
            onPick(nextPositionNumber(positionNumber));
          }}
        >
          {texts.nextPosition}
        </button>
      </div>
      <PositionForm positionNumber={positionNumber} onPick={onPick} />
    </div>
  );
}
