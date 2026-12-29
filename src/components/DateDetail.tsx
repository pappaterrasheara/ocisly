import type { PlannedDate, Proposal } from '../types';
import { formatLongDate, formatShortDate, formatTime } from '../lib/format';
import { Discussion } from './Discussion';
import { HeartButton } from './HeartButton';
import { CalendarIcon, ClockIcon, RepeatIcon, TrashIcon } from './Icons';
import { StatusChip } from './StatusChip';
import { WeatherBox } from './WeatherBox';

interface Props {
  date: PlannedDate;
  partnerName: string | null;
  onToggleFavorite: () => void;
  onDelete: () => void;
  onAccept: () => void;
  onChangeTime: () => void;
  onPlanAgain: () => void;
  onSendMessage: (body: string) => void;
  onChooseCity: () => void;
}

const statusText: Record<Proposal['status'], string> = {
  open: 'Waiting',
  accepted: 'Accepted',
  replaced: 'Replaced',
};

export function DateDetail({ date, partnerName, onToggleFavorite, onDelete, onAccept, onChangeTime, onPlanAgain, onSendMessage, onChooseCity }: Props) {
  const other = partnerName ?? 'your person';
  const waiting = date.proposals.find((p) => p.status === 'open');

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

      <WeatherBox weather={date.weather} onChooseCity={onChooseCity} />

      {date.status === 'confirmed' && (
        <div className="detail__actions">
          <button type="button" className="button button--outline" onClick={onChangeTime}>
            Suggest another time
          </button>
          <button type="button" className="button button--text" onClick={onPlanAgain}>
            <RepeatIcon /> Plan this date again
          </button>
        </div>
      )}

      {date.turn === 'mine' && (
        <div className="detail__pending">
          <p className="detail__waiting">{waiting?.name ?? other} proposed this time. Your turn.</p>
          <div className="detail__actions">
            <button type="button" className="button button--solid" onClick={onAccept}>Accept</button>
            <button type="button" className="button button--outline" onClick={onChangeTime}>
              Propose another time
            </button>
          </div>
        </div>
      )}

      {date.turn === 'theirs' && (
        <div className="detail__pending">
          <p className="detail__waiting">
            {partnerName ? `Waiting for ${partnerName} to reply.` : 'Waiting for your person to join and reply.'}
          </p>
          <div className="detail__actions">
            <button type="button" className="button button--outline" onClick={onChangeTime}>
              Change the time
            </button>
          </div>
        </div>
      )}

      {date.proposals.length > 1 && (
        <section className="history" aria-label="Time proposals">
          <h3 className="history__title">Time proposals</h3>
          <ol className="history__list">
            {date.proposals.map((p) => (
              <li key={p.id} className="history__item">
                <span>
                  {p.name} proposed {formatShortDate(p.startsAt)}, {formatTime(p.startsAt)}
                </span>
                <span className={`history__status history__status--${p.status}`}>{statusText[p.status]}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {date.hasBeenDoneBefore && <p className="detail__note">You’ve done this one before.</p>}

      <Discussion dateId={date.id} messages={date.messages} onSend={onSendMessage} />
    </article>
  );
}
