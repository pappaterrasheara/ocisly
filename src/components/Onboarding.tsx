import { useState, type FormEvent } from 'react';
import { acceptInvite, createPlanner } from '../lib/api';
import { supabase } from '../lib/supabase';
import { OrbitBackdrop } from './OrbitBackdrop';
import { LogoMark } from './LogoMark';

interface Props {
  inviteCode: string; // from an invite link, or ''
  onDone: () => void;
}

// Shown after signing in for the first time: start a planner, or join one with an invite code.
export function Onboarding({ inviteCode, onDone }: Props) {
  const [choice, setChoice] = useState<'start' | 'join'>(inviteCode ? 'join' : 'start');
  const [name, setName] = useState('');
  const [season, setSeason] = useState('');
  const [code, setCode] = useState(inviteCode);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (choice === 'start') await createPlanner(name.trim(), season.trim());
      else await acceptInvite(code.trim(), name.trim());
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <OrbitBackdrop />
      <form className="panel" onSubmit={handleSubmit}>
        <p className="logo">Us, Planned <LogoMark /></p>
        <h1 className="panel__title">{choice === 'start' ? 'Start your planner' : 'Join a planner'}</h1>

        <div className="filters" role="group" aria-label="Start or join">
          <button type="button" className={`filter ${choice === 'start' ? 'filter--active' : ''}`} aria-pressed={choice === 'start'} onClick={() => setChoice('start')}>
            Start new
          </button>
          <button type="button" className={`filter ${choice === 'join' ? 'filter--active' : ''}`} aria-pressed={choice === 'join'} onClick={() => setChoice('join')}>
            I have a code
          </button>
        </div>

        <label className="field">
          <span className="field__label">Your name</span>
          <input className="input" type="text" maxLength={40} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        {choice === 'start' ? (
          <label className="field">
            <span className="field__label">Season (optional)</span>
            <input className="input" type="text" placeholder="Summer Break 2027" maxLength={60} value={season} onChange={(e) => setSeason(e.target.value)} />
          </label>
        ) : (
          <label className="field">
            <span className="field__label">Invite code</span>
            <input className="input input--code" type="text" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
          </label>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="button button--solid" disabled={busy}>
          {busy ? 'One moment…' : choice === 'start' ? 'Start planner' : 'Join planner'}
        </button>
        <button type="button" className="button button--text" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </form>
    </div>
  );
}
