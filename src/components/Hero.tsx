import type { PlannedDate } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { formatLongDate, formatShortDate, formatTime } from '../lib/format';
import { Countdown } from './Countdown';
import { CalendarIcon, ClockIcon } from './Icons';
import { MonthCalendar } from './MonthCalendar';
import { OrbitBackdrop } from './OrbitBackdrop';
import { WeatherChip } from './WeatherBox';

interface Props {
  season: string | null;
  nextDate: PlannedDate | null;
  dates: PlannedDate[];
  selected: PlannedDate | null;
  onSelect: (id: string) => void;
  isPhone: boolean;
}

export function Hero({ season, nextDate, dates, selected, onSelect, isPhone }: Props) {
  const countdown = useCountdown(nextDate?.startsAt ?? null);

  return (
    <section className="hero">
      <OrbitBackdrop />
      <div className="hero__inner">
        <div className="hero__next">
          {season && <p className="label">{season}</p>}
          {nextDate ? (
            <>
              <div>
                <p className="label label--accent">Next date</p>
                <h1 className="hero__title">{nextDate.title}</h1>
              </div>
              <div className="meta">
                <span className="meta__item">
                  <CalendarIcon />
                  {isPhone ? formatShortDate(nextDate.startsAt) : formatLongDate(nextDate.startsAt)}
                </span>
                <span className="meta__item">
                  <ClockIcon />
                  {formatTime(nextDate.startsAt)}
                </span>
                <WeatherChip weather={nextDate.weather} />
              </div>
              {countdown && <Countdown value={countdown} />}
            </>
          ) : (
            <h1 className="hero__title">No dates planned yet</h1>
          )}
        </div>
        {!isPhone && <MonthCalendar dates={dates} selected={selected} onSelect={onSelect} />}
      </div>
    </section>
  );
}
