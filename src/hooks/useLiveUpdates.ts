import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { MessageRow } from '../lib/api';

interface Handlers {
  onMessage: (row: MessageRow) => void;
  onChange: () => void; // a date or proposal changed somewhere
}

// Listens for changes from the other person while the app is open.
export function useLiveUpdates(coupleId: string, handlers: Handlers) {
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    let timer: number | undefined;
    // Several rows often change at once (a proposal and its date), so wait a moment and reload once.
    const changed = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => latest.current.onChange(), 300);
    };

    const channel = supabase
      .channel(`planner-${coupleId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) =>
        latest.current.onMessage(payload.new as MessageRow),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dates', filter: `couple_id=eq.${coupleId}` }, changed)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'proposals' }, changed)
      .subscribe();

    // If the phone or laptop was asleep, catch up when the app is opened again.
    const onVisible = () => {
      if (document.visibilityState === 'visible') latest.current.onChange();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      supabase.removeChannel(channel);
    };
  }, [coupleId]);
}
