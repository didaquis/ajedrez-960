import { texts } from './texts';

/** Botón para ver el tablero desde el otro bando. */
export function FlipButton({ onFlip }: { onFlip: () => void }) {
  return (
    <button
      className="button button-icon"
      type="button"
      aria-label={texts.flipBoard}
      title={texts.flipBoard}
      onClick={onFlip}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4" />
      </svg>
    </button>
  );
}
