import { type SubmitEvent, useId, useState } from 'react';
import {
  drawPositionNumber,
  isPositionNumber,
  nextPositionNumber,
  previousPositionNumber,
} from './position';
import { texts } from './texts';

interface PositionPickerProps {
  positionNumber: number;
  onPick: (positionNumber: number) => void;
}

/** Número de posición escrito por el usuario; `undefined` si no es válido. */
function parsePositionNumber(text: string): number | undefined {
  // Solo dígitos: Number() daría por buenos «», «1e2» o «0x10».
  const digits = /^\s*(\d+)\s*$/.exec(text)?.[1];
  const positionNumber = Number(digits);
  return isPositionNumber(positionNumber) ? positionNumber : undefined;
}

/** Controles para cambiar de posición. */
export function PositionPicker({
  positionNumber,
  onPick,
}: PositionPickerProps) {
  const fieldId = useId();
  const errorId = useId();
  const [text, setText] = useState('');
  // Intentos no válidos con lo escrito. Se cuentan para insertar de nuevo el
  // aviso en cada uno: si no, un lector de pantalla solo anunciaría el primero.
  const [failedAttempts, setFailedAttempts] = useState(0);
  const isInvalid = failedAttempts > 0;

  // Al cambiar de posición, también con «atrás», lo escrito deja de tener
  // sentido. Se ajusta aquí y no con una `key` para no perder el foco.
  const [shownPositionNumber, setShownPositionNumber] =
    useState(positionNumber);
  if (positionNumber !== shownPositionNumber) {
    setShownPositionNumber(positionNumber);
    setText('');
    setFailedAttempts(0);
  }

  const pickWritten = (event: SubmitEvent) => {
    event.preventDefault();
    const written = parsePositionNumber(text);
    if (written === undefined) {
      setFailedAttempts(failedAttempts + 1);
      return;
    }
    setText('');
    onPick(written);
  };

  return (
    <>
      <form onSubmit={pickWritten}>
        <label htmlFor={fieldId}>{texts.positionNumber}</label>{' '}
        <input
          id={fieldId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          aria-invalid={isInvalid}
          aria-describedby={isInvalid ? errorId : undefined}
          onChange={(event) => {
            setText(event.target.value);
            setFailedAttempts(0);
          }}
        />{' '}
        <button type="submit">{texts.showPosition}</button>
        {isInvalid && (
          <p key={failedAttempts} id={errorId} role="alert">
            {texts.invalidPositionNumber}
          </p>
        )}
      </form>
      <button
        type="button"
        onClick={() => {
          onPick(previousPositionNumber(positionNumber));
        }}
      >
        {texts.previousPosition}
      </button>{' '}
      <button
        type="button"
        onClick={() => {
          onPick(nextPositionNumber(positionNumber));
        }}
      >
        {texts.nextPosition}
      </button>{' '}
      <button
        type="button"
        onClick={() => {
          onPick(drawPositionNumber(positionNumber));
        }}
      >
        {texts.drawPosition}
      </button>
    </>
  );
}
