import { useId } from 'react';
import { texts } from './texts';
import { type BoardView, VIEWS } from './use-board-view';

interface ViewPickerProps {
  view: BoardView;
  onPick: (view: BoardView) => void;
}

/** Control para ver la posición inicial o uno de sus enroques. */
export function ViewPicker({ view, onPick }: ViewPickerProps) {
  const name = useId();

  return (
    <fieldset className="view-picker">
      <legend className="visually-hidden">{texts.viewPicker}</legend>
      {VIEWS.map((option) => (
        <label key={option} className="view-option">
          <input
            type="radio"
            name={name}
            checked={option === view}
            onChange={() => {
              onPick(option);
            }}
          />
          {texts.views[option]}
        </label>
      ))}
    </fieldset>
  );
}
