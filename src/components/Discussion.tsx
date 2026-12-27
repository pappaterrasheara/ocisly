import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Message } from '../types';
import { SendIcon } from './Icons';

interface Props {
  dateId: string;
  messages: Message[];
  onSend: (body: string) => void;
}

export function Discussion({ dateId, messages, onSend }: Props) {
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length, dateId]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    onSend(body);
    setDraft('');
  };

  const inputId = `message-${dateId}`;

  return (
    <section className="discussion" aria-labelledby={`${inputId}-title`}>
      <div className="discussion__top">
        <h3 id={`${inputId}-title`} className="discussion__title">Discussion</h3>
        {messages.length > 0 && (
          <span className="discussion__count">
            {messages.length} {messages.length === 1 ? 'message' : 'messages'}
          </span>
        )}
      </div>

      {messages.length === 0 ? (
        <p className="empty">No messages yet. Say something about this date.</p>
      ) : (
        <div className="discussion__messages" ref={listRef}>
          {messages.map((m) => (
            <div key={m.id} className={`bubble ${m.fromMe ? 'bubble--me' : ''}`}>
              <span className="bubble__name">{m.name}</span>
              <span className="bubble__body">{m.body}</span>
            </div>
          ))}
        </div>
      )}

      <form className="composer" onSubmit={handleSubmit}>
        <label htmlFor={inputId} className="visually-hidden">Message about this date</label>
        <input
          id={inputId}
          className="input"
          type="text"
          placeholder="Say something…"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="button button--accent" disabled={!draft.trim()}>
          <SendIcon size={16} /> Send
        </button>
      </form>
    </section>
  );
}
