import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { OrbitBackdrop } from './OrbitBackdrop';
import { LogoMark } from './LogoMark';

export function AuthScreen() {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const result =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);

    if (result.error) {
      setError(result.error.message);
    } else if (mode === 'signUp' && !result.data.session) {
      // Happens when "Confirm email" is still on in Supabase.
      setNotice('Check your email for a confirmation link, then come back and sign in.');
    }
  };

  return (
    <div className="screen">
      <OrbitBackdrop />
      <form className="panel" onSubmit={handleSubmit}>
        <p className="logo">Us, Planned <LogoMark /></p>
        <h1 className="panel__title">{mode === 'signIn' ? 'Sign in' : 'Create your account'}</h1>

        <label className="field">
          <span className="field__label">Email</span>
          <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span className="field__label">Password</span>
          <input
            className="input"
            type="password"
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-notice" role="status">{notice}</p>}

        <button type="submit" className="button button--solid" disabled={busy}>
          {busy ? 'One moment…' : mode === 'signIn' ? 'Sign in' : 'Create account'}
        </button>
        <button
          type="button"
          className="button button--text"
          onClick={() => {
            setMode(mode === 'signIn' ? 'signUp' : 'signIn');
            setError('');
            setNotice('');
          }}
        >
          {mode === 'signIn' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </form>
    </div>
  );
}
