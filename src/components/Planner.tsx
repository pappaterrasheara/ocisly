import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Filter, Membership, PlannedDate } from '../types';
import * as api from '../lib/api';
import { supabase } from '../lib/supabase';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Header } from './Header';
import { Hero } from './Hero';
import { DateList } from './DateList';
import { DateDetail } from './DateDetail';
import { DateDialog, type DialogMode, type DialogValues } from './DateDialog';
import { InviteDialog } from './InviteDialog';
import { BackIcon, PlusIcon } from './Icons';

export function Planner({ membership }: { membership: Membership }) {
  const isPhone = useMediaQuery('(max-width: 899px)');

  const [dates, setDates] = useState<PlannedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phoneScreen, setPhoneScreen] = useState<'list' | 'detail'>('list');
  const [dialogMode, setDialogMode] = useState<DialogMode | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const all = await api.listDates(membership);
      setDates(all);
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

  const sorted = useMemo(
    () => [...dates].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
    [dates],
  );
  const visible = sorted.filter((d) => filter === 'all' || d.status === filter);
  const counts: Record<Filter, number> = {
    all: dates.length,
    pending: dates.filter((d) => d.status === 'pending').length,
    confirmed: dates.filter((d) => d.status === 'confirmed').length,
  };
  const nextDate = sorted.find((d) => d.status === 'confirmed' && new Date(d.startsAt).getTime() > Date.now()) ?? null;
  const selected = dates.find((d) => d.id === selectedId) ?? null;

  // Change the screen right away, then save to the database.
  const changeDate = (id: string, changes: api.DateChanges, local: Partial<PlannedDate>) => {
    setDates((all) => all.map((d) => (d.id === id ? { ...d, ...local } : d)));
    run(() => api.updateDate(id, changes));
  };

  const toggleFavorite = (date: PlannedDate) =>
    changeDate(date.id, { isFavorite: !date.isFavorite }, { isFavorite: !date.isFavorite });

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

  const sendMessage = (date: PlannedDate, body: string) =>
    run(async () => {
      const row = await api.sendMessage(date.id, body);
      const message = { id: row.id, fromMe: true, name: membership.me.displayName, body: row.body, sentAt: row.created_at };
      setDates((all) => all.map((d) => (d.id === date.id ? { ...d, messages: [...d.messages, message] } : d)));
    });

  const saveDialog = (values: DialogValues) => {
    const mode = dialogMode;
    setDialogMode(null);
    if (mode === 'time' && selected) {
      // A new time makes the date pending again until the other person accepts.
      changeDate(selected.id, { startsAt: values.startsAt, status: 'pending' }, { startsAt: values.startsAt, status: 'pending' });
      return;
    }
    run(async () => {
      const created = await api.addDate(membership, {
        title: values.title,
        startsAt: values.startsAt,
        place: values.place,
        previousDateId: mode === 'again' && selected ? selected.id : null,
      });
      setDates((all) => [...all, created]);
      setSelectedId(created.id);
    });
  };

  const detail = selected && (
    <DateDetail
      date={selected}
      onToggleFavorite={() => toggleFavorite(selected)}
      onDelete={() => removeDate(selected)}
      onAccept={() => changeDate(selected.id, { status: 'confirmed' }, { status: 'confirmed' })}
      onChangeTime={() => setDialogMode('time')}
      onPlanAgain={() => setDialogMode('again')}
      onSendMessage={(body) => sendMessage(selected, body)}
    />
  );

  const dialogs = (
    <>
      <DateDialog
        mode={dialogMode}
        date={dialogMode === 'new' ? null : selected}
        onSave={saveDialog}
        onClose={() => setDialogMode(null)}
      />
      <InviteDialog isOpen={inviteOpen} onClose={() => setInviteOpen(false)} />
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
        isPhone={isPhone}
      />
      {errorBanner}
      <Hero season={membership.seasonLabel} nextDate={nextDate} dates={dates} selected={selected} onSelect={selectDate} isPhone={isPhone} />

      <main className="planner">
        <div className="planner__inner">
          {loading ? (
            <p className="empty">Loading your dates…</p>
          ) : (
            <>
              <DateList
                dates={visible}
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
