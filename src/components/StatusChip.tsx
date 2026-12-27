import type { DateStatus } from '../types';

export function StatusChip({ status }: { status: DateStatus }) {
  return <span className={`chip chip--${status}`}>{status === 'confirmed' ? 'Confirmed' : 'Pending'}</span>;
}
