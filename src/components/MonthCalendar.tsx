import { useEffect, useState } from 'react';
import type { PlannedDate } from '../types';
import { formatMonthLong, sameDay } from '../lib/format';
import { ChevronIcon } from './Icons';

interface Props {
  dates: PlannedDate[];
  selected: PlannedDate | null;
  onSelect: (id: string) => void;
}

const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function MonthCalendar({ dates, selected, onSelect }: Props) {
  // The month on screen. It follows the selected date, and the arrows move it.
  const [month, setMonth] = useState(() => startOfMonth(selected ? new Date(selected.startsAt) : new Date()));

  const selectedStart = selected?.startsAt;
  useEffect(() => {
    if (selectedStart) setMonth(startOfMonth(new Date(selectedStart)));
  }, [selectedStart]);

  const blanks = month.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const moveMonth = (step: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));

  return (
    <section className="calendar" aria-label="Calendar">
      <div className="calendar__top">
        <h2 className="calendar__title">{formatMonthLong(month)}</h2>
        <div className="calendar__arrows">
          <button type="button" className="icon-button" aria-label="Previous month" onClick={() => moveMonth(-1)}>
            <ChevronIcon direction="left" />
          </button>
          <button type="button" className="icon-button" aria-label="Next month" onClick={() => moveMonth(1)}>
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>

      <div className="calendar__grid calendar__weekdays" aria-hidden="true">
        {weekdays.map((day, i) => (
          <span key={i}>{day}</span>
        ))}
      </div>

      <div className="calendar__grid">
        {cells.map((day, i) => {
          if (!day) return <span key={i} />;
          const planned = dates.find((d) => sameDay(new Date(d.startsAt), day));
          const isSelected = !!selected && sameDay(new Date(selected.startsAt), day);
          const className = `calendar__day ${planned ? 'calendar__day--planned' : ''} ${isSelected ? 'calendar__day--selected' : ''}`;

          if (!planned) {
            return (
              <span key={i} className={className}>
                {day.getDate()}
              </span>
            );
          }
          return (
            <button
              key={i}
              type="button"
              className={className}
              aria-label={`${planned.title}, ${day.toDateString()}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(planned.id)}
            >
              {day.getDate()}
              <span className={`dot dot--${planned.status}`} />
            </button>
          );
        })}
      </div>

      <div className="calendar__legend">
        <span><span className="dot dot--confirmed" /> Confirmed</span>
        <span><span className="dot dot--pending" /> Pending</span>
      </div>
    </section>
  );
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
