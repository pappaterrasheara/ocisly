import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { PlannedDate } from '../types';
import { fromInputs, toDateInput, toTimeInput } from '../lib/format';

export type DialogMode = 'new' | 'again' | 'time';

export interface DialogValues {
  title: string;
  startsAt: string;
  place: string;
}

interface Props {
  mode: DialogMode | null; // null = closed
  date: PlannedDate | null; // the date being repeated or re-timed
  onSave: (values: DialogValues) => void;
  onClose: () => void;
}

const copy: Record<DialogMode, { heading: string; save: string }> = {
  new: { heading: 'Add a date', save: 'Send proposal' },
  again: { heading: 'Plan this date again', save: 'Send proposal' },
  time: { heading: 'Propose another time', save: 'Send new time' },
};

export function DateDialog({ mode, date, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');

  // Open or close the native dialog, and fill in the fields for the chosen mode.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mode) {
      setTitle(date?.title ?? '');
      setPlace(date?.place ?? '');
      setDay(mode === 'time' && date ? toDateInput(date.startsAt) : '');
      setTime(mode === 'time' && date ? toTimeInput(date.startsAt) : '');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [mode, date]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !day || !time) return;
    onSave({ title: title.trim(), startsAt: fromInputs(day, time), place: place.trim() });
  };

  const text = copy[mode ?? 'new'];

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="dialog-title" onClose={onClose}>
      <form className="dialog__form" onSubmit={handleSubmit}>
        <h2 id="dialog-title" className="dialog__title">{text.heading}</h2>

        <label className="field">
          <span className="field__label">What</span>
          <input
            className="input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={mode === 'time'}
            required
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Day</span>
            <input className="input" type="date" value={day} onChange={(e) => setDay(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field__label">Time</span>
            <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </label>
        </div>

        <label className="field">
          <span className="field__label">Where (optional)</span>
          <input
            className="input"
            type="text"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            disabled={mode === 'time'}
          />
        </label>

        <div className="dialog__actions">
          <button type="button" className="button button--outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button--solid">{text.save}</button>
        </div>
      </form>
    </dialog>
  );
}
