import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Membership } from './types';
import { getMembership } from './lib/api';
import { isConfigured } from './lib/supabase';
import { useSession } from './hooks/useSession';
import { AuthScreen } from './components/AuthScreen';
import { Onboarding } from './components/Onboarding';
import { Planner } from './components/Planner';
import { LogoMark } from './components/LogoMark';

// An invite link looks like https://…/?invite=AB12CD34
const inviteFromLink = new URLSearchParams(window.location.search).get('invite') ?? '';

export default function App() {
  const session = useSession();
  const userId = session?.user.id ?? null;
  const [membership, setMembership] = useState<Membership | null | undefined>(undefined);
  const [error, setError] = useState('');

  const loadMembership = useCallback(async () => {
    if (!userId) return;
    try {
      setMembership(await getMembership(userId));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your planner.');
    }
  }, [userId]);

  useEffect(() => {
    setMembership(undefined);
    loadMembership();
  }, [loadMembership]);

  if (!isConfigured) {
    return (
      <Message title="Almost there">
        Add your Supabase URL and publishable key to a file called .env.local, then restart with npm run dev.
      </Message>
    );
  }
  if (session === undefined) return <Message title="Loading…" />;
  if (!session) return <AuthScreen />;
  if (error) return <Message title="Something went wrong">{error}</Message>;
  if (membership === undefined) return <Message title="Loading your planner…" />;
  if (!membership) {
    return (
      <Onboarding
        inviteCode={inviteFromLink}
        onDone={() => {
          window.history.replaceState(null, '', window.location.pathname);
          loadMembership();
        }}
      />
    );
  }
  return <Planner membership={membership} />;
}

function Message({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="screen">
      <div className="panel">
        <p className="logo">Us, Planned <LogoMark /></p>
        <h1 className="panel__title">{title}</h1>
        {children && <p className="dialog__text">{children}</p>}
      </div>
    </div>
  );
}
