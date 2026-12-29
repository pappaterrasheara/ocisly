import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Place, PlannedDate, WeatherInfo } from '../types';
import { fromInputs, toDateInput, toTimeInput } from '../lib/format';
import { weatherFor } from '../lib/weather';
import { CityPicker } from './CityPicker';
import { CloudSunIcon, WarningIcon } from './Icons';

export type DialogMode = 'new' | 'again' | 'time';

export interface DialogValues {
  title: string;
  startsAt: string;
  place: string;
  city: Place | null;
}

interface Props {
  mode: DialogMode | null; // null = closed
  date: PlannedDate | null; // the date being repeated or re-timed
  homeCity: Place | null;
  onSave: (values: DialogValues) => void;
  onClose: () => void;
}

const copy: Record<DialogMode, { heading: string; save: string }> = {
  new: { heading: 'Add a date', save: 'Send proposal' },
  again: { heading: 'Plan this date again', save: 'Send proposal' },
  time: { heading: 'Propose a new time', save: 'Send new time' },
};

export function DateDialog({ mode, date, homeCity, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [city, setCity] = useState<Place | null>(null);
  const [preview, setPreview] = useState<WeatherInfo | null>(null);

  // Open or close the native dialog, and fill in the fields for the chosen mode.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mode) {
      setTitle(date?.title ?? '');
      setPlace(date?.place ?? '');
      setCity(date?.city ?? homeCity);
      setDay(mode === 'time' && date ? toDateInput(date.startsAt) : '');
      setTime(mode === 'time' && date ? toTimeInput(date.startsAt) : '');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [mode, date, homeCity]);

  // Show the forecast for the chosen day and time before the proposal is sent.
  useEffect(() => {
    if (!mode || !day || !time) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    setPreview({ state: 'loading' });
    weatherFor(city, fromInputs(day, time)).then((info) => {
      if (!cancelled) setPreview(info);
    });
    return () => {
      cancelled = true;
    };
  }, [mode, day, time, city?.latitude, city?.longitude]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !day || !time) return;
    onSave({ title: title.trim(), startsAt: fromInputs(day, time), place: place.trim(), city });
  };

  const text = copy[mode ?? 'new'];

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="dialog-title" onClose={onClose}>
      <form className="dialog__form" onSubmit={handleSubmit}>
        <h2 id="dialog-title" className="dialog__title">{text.heading}</h2>

        <label className="field">
          <span className="field__label">What</span>
          <input className="input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} disabled={mode === 'time'} required />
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
          <input className="input" type="text" value={place} onChange={(e) => setPlace(e.target.value)} disabled={mode === 'time'} />
        </label>

        <CityPicker value={city} onChange={setCity} disabled={mode === 'time'} />

        {preview && <Preview info={preview} />}

        <div className="dialog__actions">
          <button type="button" className="button button--outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button--solid">{text.save}</button>
        </div>
      </form>
    </dialog>
  );
}

function Preview({ info }: { info: WeatherInfo }) {
  const messages: Record<Exclude<WeatherInfo['state'], 'ready'>, string> = {
    loading: 'Checking the forecast…',
    later: 'Forecast not out yet for that day.',
    unavailable: 'No forecast for that day.',
    'no-place': 'Pick a city to see the forecast.',
  };
  const warning = info.state === 'ready' && info.isWarning;
  return (
    <p className={`dialog__weather ${warning ? 'dialog__weather--warning' : ''}`} aria-live="polite">
      {warning ? <WarningIcon size={16} /> : <CloudSunIcon size={16} />}
      {info.state === 'ready' ? `Forecast: ${info.summary}` : messages[info.state]}
    </p>
  );
}
