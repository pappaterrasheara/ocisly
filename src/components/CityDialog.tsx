import { useEffect, useRef, useState } from 'react';
import type { Place } from '../types';
import { CityPicker } from './CityPicker';

interface Props {
  isOpen: boolean;
  current: Place | null;
  onSave: (place: Place) => void;
  onClose: () => void;
}

export function CityDialog({ isOpen, current, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [place, setPlace] = useState<Place | null>(current);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setPlace(current);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, current]);

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="city-title" onClose={onClose}>
      <div className="dialog__form">
        <h2 id="city-title" className="dialog__title">Weather city</h2>
        <p className="dialog__text">Pick the city this date is in, so the forecast matches where you’ll be.</p>
        <CityPicker value={place} onChange={setPlace} />
        <div className="dialog__actions">
          <button type="button" className="button button--outline" onClick={onClose}>Cancel</button>
          <button type="button" className="button button--solid" disabled={!place} onClick={() => place && onSave(place)}>
            Save
          </button>
        </div>
      </div>
    </dialog>
  );
}
