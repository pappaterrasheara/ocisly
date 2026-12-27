import type { PlannedDate } from '../types';
import { formatLongDate, formatTime } from '../lib/format';
import { Discussion } from './Discussion';
import { HeartButton } from './HeartButton';
import { CalendarIcon, ClockIcon, RepeatIcon, TrashIcon } from './Icons';
import { StatusChip } from './StatusChip';
import { WeatherBox } from './WeatherBox';

interface Props {
  date: PlannedDate;
  onToggleFavorite: () => void;
  onDelete: () => void;
  onAccept: () => void;
  onChangeTime: () => void;
  onPlanAgain: () => void;
  onSendMessage: (body: string) => void;
}

export function DateDetail({ date, onToggleFavorite, onDelete, onAccept, onChangeTime, onPlanAgain, onSendMessage }: Props) {
  const isConfirmed = date.status === 'confirmed';

  return (
    <article className="detail" aria-labelledby="detail-title">
      <div className="detail__top">
        <StatusChip status={date.status} />
        <div className="detail__icons">
          <HeartButton isOn={date.isFavorite} title={date.title} onToggle={onToggleFavorite} />
          <button type="button" className="icon-button" aria-label={`Delete ${date.title}`} onClick={onDelete}>
            <TrashIcon />
          </button>
        </div>
      </div>

      <h2 id="detail-title" className="detail__title">{date.title}</h2>

      <div className="meta">
        <span className="meta__item"><CalendarIcon />{formatLongDate(date.startsAt)}</span>
        <span className="meta__item"><ClockIcon />{formatTime(date.startsAt)}</span>
        {date.place && <span className="meta__item">{date.place}</span>}
      </div>

      <WeatherBox weather={date.weather} />

      {isConfirmed ? (
        <div className="detail__actions">
          <button type="button" className="button button--outline" onClick={onChangeTime}>
            Suggest another time
          </button>
          <button type="button" className="button button--text" onClick={onPlanAgain}>
            <RepeatIcon /> Plan this date again
          </button>
        </div>
      ) : (
        <div className="detail__pending">
          <p className="detail__waiting">Proposed time, waiting for a reply</p>
          <div className="detail__actions">
            <button type="button" className="button button--solid" onClick={onAccept}>Accept</button>
            <button type="button" className="button button--outline" onClick={onChangeTime}>
              Propose another time
            </button>
          </div>
        </div>
      )}

      {date.hasBeenDoneBefore && <p className="detail__note">You’ve done this one before.</p>}

      <Discussion dateId={date.id} messages={date.messages} onSend={onSendMessage} />
    </article>
  );
}
