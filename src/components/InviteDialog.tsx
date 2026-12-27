import { useEffect, useRef, useState } from 'react';
import { createInvite } from '../lib/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteDialog({ isOpen, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setCode('');
      setError('');
      setCopied(false);
      if (!dialog.open) dialog.showModal();
      createInvite()
        .then(setCode)
        .catch((err: Error) => setError(err.message));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const link = code ? `${window.location.origin}/?invite=${code}` : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError('Copying didn’t work. Select the link and copy it yourself.');
    }
  };

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="invite-title" onClose={onClose}>
      <div className="dialog__form">
        <h2 id="invite-title" className="dialog__title">Invite your person</h2>
        <p className="dialog__text">Send them this link. They create an account and join your planner. The code works once and expires in 7 days.</p>

        {!code && !error && <p className="empty">Making your invite…</p>}
        {code && (
          <>
            <div className="invite-code" aria-label={`Invite code ${code}`}>{code}</div>
            <input className="input" type="text" readOnly value={link} aria-label="Invite link" onFocus={(e) => e.target.select()} />
          </>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="dialog__actions">
          <button type="button" className="button button--outline" onClick={onClose}>Close</button>
          {code && (
            <button type="button" className="button button--solid" onClick={copyLink}>
              {copied ? 'Copied' : 'Copy link'}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
