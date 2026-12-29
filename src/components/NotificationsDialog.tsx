import { useEffect, useRef, useState } from 'react';
import { notifyPartner, pushStatus, turnOffPush, turnOnPush, type PushStatus } from '../lib/push';

interface Props {
  isOpen: boolean;
  userId: string;
  onClose: () => void;
}

export function NotificationsDialog({ isOpen, userId, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setNote('');
      setStatus(null);
      pushStatus().then(setStatus).catch(() => setStatus('unsupported'));
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const act = async (action: () => Promise<PushStatus>) => {
    setBusy(true);
    setNote('');
    try {
      setStatus(await action());
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setBusy(true);
    await notifyPartner('test');
    setBusy(false);
    setNote('Sent. It should pop up in a few seconds.');
  };

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="notify-title" onClose={onClose}>
      <div className="dialog__form">
        <h2 id="notify-title" className="dialog__title">Notifications</h2>
        <p className="dialog__text">
          Get a heads-up when a time is proposed or accepted, when a message comes in, and reminders at 7 PM the evening
          before and 2 hours before each date.
        </p>

        {status === null && <p className="empty">Checking this device…</p>}

        {status === 'needs-install' && (
          <div className="steps">
            <p className="dialog__text">On iPhone, notifications only work from the Home Screen app:</p>
            <ol className="steps__list">
              <li>Tap the <strong>Share</strong> button (the square with an arrow).</li>
              <li>Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
              <li>Open <strong>Us, Planned</strong> from your Home Screen and come back here.</li>
            </ol>
          </div>
        )}

        {status === 'unsupported' && (
          <p className="dialog__text">This browser can’t show notifications. Try Chrome, Edge, or Safari on iPhone from the Home Screen.</p>
        )}

        {status === 'blocked' && (
          <p className="dialog__text">
            Notifications are blocked for this app. Allow them in your phone’s Settings (Notifications › Us, Planned) or in
            your browser’s site settings, then come back here.
          </p>
        )}

        {status === 'on' && <p className="form-notice">Notifications are on for this device.</p>}

        {note && <p className="dialog__text" role="status">{note}</p>}

        <div className="dialog__actions">
          <button type="button" className="button button--outline" onClick={onClose}>Close</button>
          {status === 'off' && (
            <button type="button" className="button button--solid" disabled={busy} onClick={() => act(() => turnOnPush(userId))}>
              Turn on
            </button>
          )}
          {status === 'on' && (
            <>
              <button type="button" className="button button--outline" disabled={busy} onClick={() => act(turnOffPush)}>
                Turn off
              </button>
              <button type="button" className="button button--solid" disabled={busy} onClick={sendTest}>
                Send a test
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
