import { useId, useRef, useState } from 'react';
import { fenOf, notationOf } from './position';
import { urlOf } from './position-url';
import { texts } from './texts';

const COPYABLES = ['link', 'notation', 'fen'] as const;

type Copyable = (typeof COPYABLES)[number];

interface CopyResult {
  copyable: Copyable;
  positionNumber: number;
  succeeded: boolean;
  /** Distingue los intentos, para anunciar también los que se repiten. */
  attempt: number;
}

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    // Sin HTTPS no hay portapapeles: también acaba en el `catch`.
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Notación de la posición inicial y botones para copiar sus datos. */
export function PositionData({ positionNumber }: { positionNumber: number }) {
  const fieldId = useId();
  const latestAttempt = useRef(0);
  const [lastResult, setLastResult] = useState<CopyResult>();

  // Se ajusta aquí y no con una `key` para no perder el foco.
  const [shownPositionNumber, setShownPositionNumber] =
    useState(positionNumber);
  if (positionNumber !== shownPositionNumber) {
    setShownPositionNumber(positionNumber);
    setLastResult(undefined);
  }

  // Una copia puede terminar cuando ya se muestra otra posición.
  const result =
    lastResult?.positionNumber === positionNumber ? lastResult : undefined;

  const notation = notationOf(positionNumber);
  const data: Record<Copyable, string> = {
    link: urlOf(positionNumber),
    notation,
    fen: fenOf(positionNumber),
  };

  const copy = async (copyable: Copyable) => {
    latestAttempt.current += 1;
    const attempt = latestAttempt.current;
    const succeeded = await writeToClipboard(data[copyable]);
    // Si mientras tanto se ha pedido otra copia, solo cuenta la última.
    if (attempt === latestAttempt.current) {
      setLastResult({ copyable, positionNumber, succeeded, attempt });
    }
  };

  return (
    <div>
      <p className="notation">
        {texts.dataNames.notation} <strong translate="no">{notation}</strong>
      </p>
      <div className="copy-buttons">
        {COPYABLES.map((copyable) => (
          <button
            key={copyable}
            className="button"
            type="button"
            onClick={() => {
              void copy(copyable);
            }}
          >
            {texts.copy[copyable]}
          </button>
        ))}
      </div>
      {/* Siempre en el documento: un lector de pantalla solo anuncia los cambios
          de una región que ya existía. */}
      <div className="copy-result" aria-live="polite">
        {result && (
          <p key={result.attempt}>
            {result.succeeded
              ? texts.copied[result.copyable]
              : texts.copyFailed}
          </p>
        )}
      </div>
      {result?.succeeded === false && (
        <div className="copy-by-hand">
          <label htmlFor={fieldId}>{texts.dataNames[result.copyable]}</label>
          <input
            className="field"
            id={fieldId}
            type="text"
            readOnly
            value={data[result.copyable]}
            onFocus={(event) => {
              event.target.select();
            }}
          />
        </div>
      )}
    </div>
  );
}
