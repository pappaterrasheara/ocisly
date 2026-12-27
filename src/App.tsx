import { useMemo, useState } from 'react';
import type { Filter, PlannedDate } from './types';
import { sampleDates, seasonLabel } from './data/sampleDates';
import { useMediaQuery } from './hooks/useMediaQuery';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DateList } from './components/DateList';
import { DateDetail } from './components/DateDetail';
import { DateDialog, type DialogMode, type DialogValues } from './components/DateDialog';
import { BackIcon, PlusIcon } from './components/Icons';

// A simple unique id for things created in the browser (phase 2 lets the database make ids).
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

export default function App() {
  const isPhone = useMediaQuery('(max-width: 899px)');

  // Everything lives in memory for phase 1. Refreshing the page resets it.
  const [dates, setDates] = useState<PlannedDate[]>(sampleDates);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(sampleDates[0]?.id ?? null);
  const [phoneScreen, setPhoneScreen] = useState<'list' | 'detail'>('list');
  const [dialogMode, setDialogMode] = useState<DialogMode | null>(null);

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

  // The next confirmed date that hasn't happened yet.
  const nextDate = sorted.find((d) => d.status === 'confirmed' && new Date(d.startsAt).getTime() > Date.now()) ?? null;
  const selected = dates.find((d) => d.id === selectedId) ?? null;

  const updateDate = (id: string, change: Partial<PlannedDate>) =>
    setDates((all) => all.map((d) => (d.id === id ? { ...d, ...change } : d)));

  const selectDate = (id: string) => {
    setSelectedId(id);
    if (isPhone) setPhoneScreen('detail');
  };

  const deleteDate = (date: PlannedDate) => {
    if (!window.confirm(`Delete “${date.title}”?`)) return;
    setDates((all) => all.filter((d) => d.id !== date.id));
    setSelectedId(null);
    setPhoneScreen('list');
  };

  const sendMessage = (date: PlannedDate, body: string) =>
    updateDate(date.id, {
      messages: [...date.messages, { id: newId(), fromMe: true, name: 'Sheara', body, sentAt: new Date().toISOString() }],
    });

  const saveDialog = (values: DialogValues) => {
    if (dialogMode === 'time' && selected) {
      // A new proposed time makes the date pending again until the other person accepts.
      updateDate(selected.id, { startsAt: values.startsAt, status: 'pending', weather: null });
    } else {
      const newDate: PlannedDate = {
        id: newId(),
        title: values.title,
        status: 'pending',
        startsAt: values.startsAt,
        place: values.place,
        isFavorite: false,
        hasBeenDoneBefore: dialogMode === 'again',
        weather: null,
        messages: [],
      };
      setDates((all) => [...all, newDate]);
      setSelectedId(newDate.id);
    }
    setDialogMode(null);
  };

  const detail = selected && (
    <DateDetail
      date={selected}
      onToggleFavorite={() => updateDate(selected.id, { isFavorite: !selected.isFavorite })}
      onDelete={() => deleteDate(selected)}
      onAccept={() => updateDate(selected.id, { status: 'confirmed' })}
      onChangeTime={() => setDialogMode('time')}
      onPlanAgain={() => setDialogMode('again')}
      onSendMessage={(body) => sendMessage(selected, body)}
    />
  );

  const dialog = (
    <DateDialog
      mode={dialogMode}
      date={dialogMode === 'new' ? null : selected}
      onSave={saveDialog}
      onClose={() => setDialogMode(null)}
    />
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
        <main className="phone-detail__body">{detail}</main>
        {dialog}
      </div>
    );
  }

  return (
    <div className="app">
      <Header filter={filter} counts={counts} onFilterChange={setFilter} onAddDate={() => setDialogMode('new')} isPhone={isPhone} />
      <Hero season={seasonLabel} nextDate={nextDate} dates={dates} selected={selected} onSelect={selectDate} isPhone={isPhone} />

      <main className="planner">
        <div className="planner__inner">
          <DateList
            dates={visible}
            selectedId={selectedId}
            showSelection={!isPhone}
            onSelect={selectDate}
            onToggleFavorite={(id) => {
              const date = dates.find((d) => d.id === id);
              if (date) updateDate(id, { isFavorite: !date.isFavorite });
            }}
          />
          {!isPhone && (detail ?? <p className="empty detail-empty">Pick a date to see its details.</p>)}
        </div>
      </main>

      {isPhone && (
        <div className="add-bar">
          <button type="button" className="button button--solid button--wide" onClick={() => setDialogMode('new')}>
            <PlusIcon /> Add date
          </button>
        </div>
      )}
      {dialog}
    </div>
  );
}
