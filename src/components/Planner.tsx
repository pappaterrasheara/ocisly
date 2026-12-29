import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Filter, Membership, Place, PlannedDate } from '../types';
import * as api from '../lib/api';
import { supabase } from '../lib/supabase';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useLiveUpdates } from '../hooks/useLiveUpdates';
import { useWeather } from '../hooks/useWeather';
import { readSeen, writeSeen, type Seen } from '../lib/seen';
import { Header } from './Header';
import { Hero } from './Hero';
import { DateList } from './DateList';
import { DateDetail } from './DateDetail';
import { DateDialog, type DialogMode, type DialogValues } from './DateDialog';
import { InviteDialog } from './InviteDialog';
import { CityDialog } from './CityDialog';
import { NotificationsDialog } from './NotificationsDialog';
import { notifyPartner } from '../lib/push';
import { BackIcon, PlusIcon } from './Icons';

// A tapped notification opens the app at /?date=<id>.
const linkedDate = new URLSearchParams(window.location.search).get('date');
if (linkedDate) window.history.replaceState(null, '', window.location.pathname);

export function Planner({ membership }: { membership: Membership }) {
  const isPhone = useMediaQuery('(max-width: 899px)');

  const [dates, setDates] = useState<PlannedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(linkedDate);
  const [phoneScreen, setPhoneScreen] = useState<'list' | 'detail'>(linkedDate ? 'detail' : 'list');
  const [dialogMode, setDialogMode] = useState<DialogMode | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [seen, setSeen] = useState<Seen | null>(() => readSeen());
  const [homeCity, setHomeCity] = useState<Place | null>(membership.homeCity);
  const [cityOpen, setCityOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const all = await api.listDates(membership);
      setDates(all);
      // First time on this device: treat everything already there as read.
      setSeen((current) => {
        if (current) return current;
        const start: Seen = {};
        for (const d of all) {
          const last = d.messages[d.messages.length - 1];
          if (last) start[d.id] = last.sentAt;
        }
        writeSeen(start);
        return start;
      });
      setSelectedId((current) => current ?? all[0]?.id ?? null);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your dates.');
    } finally {
      setLoading(false);
    }
  }, [membership]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs a database change; if it fails, shows the error and reloads so the screen matches the database.
  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t save. Try again.');
      load();
    }
  };

  const weather = useWeather(dates, homeCity);
  const withWeather = useMemo(
    () => dates.map((d) => ({ ...d, weather: weather[d.id] ?? d.weather })),
    [dates, weather],
  );
  const sorted = useMemo(
    () => [...withWeather].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
    [withWeather],
  );
  const visible = sorted.filter((d) => filter === 'all' || d.status === filter);
  const counts: Record<Filter, number> = {
    all: dates.length,
    pending: dates.filter((d) => d.status === 'pending').length,
    confirmed: dates.filter((d) => d.status === 'confirmed').length,
  };
  const nextDate = sorted.find((d) => d.status === 'confirmed' && new Date(d.startsAt).getTime() > Date.now()) ?? null;
  const selected = withWeather.find((d) => d.id === selectedId) ?? null;

  // Change the heart right away, then save it.
  const toggleFavorite = (date: PlannedDate) => {
    setDates((all) => all.map((d) => (d.id === date.id ? { ...d, isFavorite: !date.isFavorite } : d)));
    run(() => api.setFavorite(date.id, !date.isFavorite));
  };

  const selectDate = (id: string) => {
    setSelectedId(id);
    if (isPhone) setPhoneScreen('detail');
  };

  const removeDate = (date: PlannedDate) => {
    if (!window.confirm(`Delete “${date.title}”?`)) return;
    setDates((all) => all.filter((d) => d.id !== date.id));
    setSelectedId(null);
    setPhoneScreen('list');
    run(() => api.deleteDate(date.id));
  };

  // Adds a message to its date unless it's already there (it can arrive both from sending and from the live update).
  const addMessage = (row: api.MessageRow) =>
    setDates((all) =>
      all.map((d) =>
        d.id !== row.date_id || d.messages.some((m) => m.id === row.id)
          ? d
          : { ...d, messages: [...d.messages, api.toMessage(row, membership)] },
      ),
    );

  const sendMessage = (date: PlannedDate, body: string) =>
    run(async () => {
      const row = await api.sendMessage(date.id, body);
      addMessage({ ...row, date_id: date.id });
      notifyPartner('message', row.id);
    });

  useLiveUpdates(membership.coupleId, { onMessage: addMessage, onChange: load });

  // The open date counts as read, including messages that arrive while it's open.
  const detailOpen = !!selected && (!isPhone || phoneScreen === 'detail');
  const lastMessageAt = selected?.messages[selected.messages.length - 1]?.sentAt;
  useEffect(() => {
    if (!detailOpen || !selected || !lastMessageAt) return;
    setSeen((current) => {
      if (current && current[selected.id] && current[selected.id] >= lastMessageAt) return current;
      const next = { ...(current ?? {}), [selected.id]: lastMessageAt };
      writeSeen(next);
      return next;
    });
  }, [detailOpen, selected?.id, lastMessageAt]);

  const unreadIds = new Set(
    dates
      .filter((d) => d.messages.some((m) => !m.fromMe && (!seen?.[d.id] || m.sentAt > seen[d.id])))
      .map((d) => d.id),
  );

  const saveDialog = (values: DialogValues) => {
    const mode = dialogMode;
    setDialogMode(null);
    if (mode === 'time' && selected) {
      // A new time makes the date pending again until the other person accepts.
      run(async () => {
        await api.proposeTime(selected.id, values.startsAt);
        notifyPartner('proposal', selected.id);
        await load();
      });
      return;
    }
    run(async () => {
      const created = await api.addDate(membership, {
        title: values.title,
        startsAt: values.startsAt,
        place: values.place,
        city: values.city,
        previousDateId: mode === 'again' && selected ? selected.id : null,
      });
      if (!homeCity && values.city) await saveHomeCity(values.city);
      setDates((all) => [...all, created]);
      setSelectedId(created.id);
      notifyPartner('proposal', created.id);
    });
  };

  // The first city anyone picks becomes the planner's home city, used for dates without their own.
  const saveHomeCity = async (city: Place) => {
    setHomeCity(city);
    await api.setHomeCity(membership.coupleId, city);
  };

  const saveDateCity = (city: Place) => {
    setCityOpen(false);
    if (!selected) return;
    setDates((all) => all.map((d) => (d.id === selected.id ? { ...d, city } : d)));
    run(async () => {
      await api.setDateCity(selected.id, city);
      if (!homeCity) await saveHomeCity(city);
    });
  };

  const detail = selected && (
    <DateDetail
      date={selected}
      onToggleFavorite={() => toggleFavorite(selected)}
      onDelete={() => removeDate(selected)}
      partnerName={membership.partner?.displayName ?? null}
      onAccept={() =>
        run(async () => {
          await api.acceptProposal(selected.id);
          notifyPartner('accepted', selected.id);
          await load();
        })
      }
      onChangeTime={() => setDialogMode('time')}
      onPlanAgain={() => setDialogMode('again')}
      onSendMessage={(body) => sendMessage(selected, body)}
      onChooseCity={() => setCityOpen(true)}
    />
  );

  const dialogs = (
    <>
      <DateDialog
        mode={dialogMode}
        date={dialogMode === 'new' ? null : selected}
        homeCity={homeCity}
        onSave={saveDialog}
        onClose={() => setDialogMode(null)}
      />
      <InviteDialog isOpen={inviteOpen} onClose={() => setInviteOpen(false)} />
      <NotificationsDialog isOpen={notifyOpen} userId={membership.me.userId} onClose={() => setNotifyOpen(false)} />
      <CityDialog isOpen={cityOpen} current={selected?.city ?? homeCity} onSave={saveDateCity} onClose={() => setCityOpen(false)} />
    </>
  );

  const errorBanner = error && (
    <div className="banner" role="alert">
      <span>{error}</span>
      <button type="button" className="button button--text" onClick={() => setError('')}>Dismiss</button>
    </div>
  );

  // Phone: a tapped date gets its own screen with a back arrow.
  if (isPhone && phoneScreen === 'detail' && detail) {
    return (
      <div className="app app--phone-detail">
        <header className="phone-detail__bar">
          <button type="button" className="icon-button icon-button--boxed" aria-label="Back to dates" onClick={() => setPhoneScreen('list')}>
            <BackIcon />
          </button>
          <span className="label">Date details</span>
        </header>
        {errorBanner}
        <main className="phone-detail__body">{detail}</main>
        {dialogs}
      </div>
    );
  }

  return (
    <div className="app">
      <Header
        filter={filter}
        counts={counts}
        onFilterChange={setFilter}
        onAddDate={() => setDialogMode('new')}
        showInvite={!membership.partner}
        onInvite={() => setInviteOpen(true)}
        onSignOut={() => supabase.auth.signOut()}
        onNotifications={() => setNotifyOpen(true)}
        isPhone={isPhone}
      />
      {errorBanner}
      <Hero season={membership.seasonLabel} nextDate={nextDate} dates={withWeather} selected={selected} onSelect={selectDate} isPhone={isPhone} />

      <main className="planner">
        <div className="planner__inner">
          {loading ? (
            <p className="empty">Loading your dates…</p>
          ) : (
            <>
              <DateList
                dates={visible}
                unreadIds={unreadIds}
                selectedId={selectedId}
                showSelection={!isPhone}
                onSelect={selectDate}
                onToggleFavorite={(id) => {
                  const date = dates.find((d) => d.id === id);
                  if (date) toggleFavorite(date);
                }}
              />
              {!isPhone && (detail ?? <p className="empty detail-empty">Pick a date to see its details, or add your first one.</p>)}
            </>
          )}
        </div>
      </main>

      {isPhone && (
        <div className="add-bar">
          <button type="button" className="button button--solid button--wide" onClick={() => setDialogMode('new')}>
            <PlusIcon /> Add date
          </button>
        </div>
      )}
      {dialogs}
    </div>
  );
}
