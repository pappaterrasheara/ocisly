import type { PlannedDate } from '../types';
import { formatDayNumber, formatMonthShort, formatTime } from '../lib/format';
import { HeartButton } from './HeartButton';
import { StatusChip } from './StatusChip';

interface Props {
  dates: PlannedDate[];
  unreadIds: Set<string>;
  selectedId: string | null;
  showSelection: boolean;
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function DateList({ dates, unreadIds, selectedId, showSelection, onSelect, onToggleFavorite }: Props) {
  return (
    <section className="date-list" aria-labelledby="date-list-title">
      <h2 id="date-list-title" className="section-title">Possible dates</h2>
      {dates.length === 0 ? (
        <p className="empty">Nothing here yet. Add a date to start planning.</p>
      ) : (
        <ul className="date-list__items">
          {dates.map((date) => {
            const isSelected = showSelection && date.id === selectedId;
            return (
              <li key={date.id} className={`date-row ${isSelected ? 'date-row--selected' : ''}`}>
                <button
                  type="button"
                  className="date-row__main"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onSelect(date.id)}
                >
                  <span className="date-row__day">
                    <span className="date-row__number">{formatDayNumber(date.startsAt)}</span>
                    <span className="date-row__month">{formatMonthShort(date.startsAt)}</span>
                  </span>
                  <span className="date-row__text">
                    <span className="date-row__title">
                      {date.title}
                      {unreadIds.has(date.id) && <span className="unread-dot" role="img" aria-label="New message" />}
                    </span>
                    <span className="date-row__meta">
                      <StatusChip status={date.status} />
                      {formatTime(date.startsAt)}
                      {date.turn === 'mine' && <span className="turn-tag">Your turn</span>}
                    </span>
                  </span>
                </button>
                <HeartButton isOn={date.isFavorite} title={date.title} onToggle={() => onToggleFavorite(date.id)} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
