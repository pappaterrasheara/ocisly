import type { Filter } from '../types';
import { BellIcon, InviteIcon, PlusIcon, SignOutIcon } from './Icons';
import { LogoMark } from './LogoMark';

interface Props {
  filter: Filter;
  counts: Record<Filter, number>;
  onFilterChange: (filter: Filter) => void;
  onAddDate: () => void;
  showInvite: boolean;
  onInvite: () => void;
  onSignOut: () => void;
  onNotifications: () => void;
  isPhone: boolean;
}

const filters: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'all', label: 'All' },
];

export function Header({ filter, counts, onFilterChange, onAddDate, showInvite, onInvite, onSignOut, onNotifications, isPhone }: Props) {
  const filterButtons = (
    <nav className="filters" aria-label="Filter dates">
      {filters.map((f) => (
        <button
          key={f.id}
          type="button"
          className={`filter ${filter === f.id ? 'filter--active' : ''}`}
          aria-pressed={filter === f.id}
          onClick={() => onFilterChange(f.id)}
        >
          {f.label} <span className="filter__count">{counts[f.id]}</span>
        </button>
      ))}
    </nav>
  );

  return (
    <header className="header">
      <div className="header__bar">
        <span className="logo">
          Us, Planned <LogoMark />
        </span>
        {!isPhone && filterButtons}
        <div className="header__actions">
          {showInvite && (
            <button type="button" className="button button--outline header__invite" onClick={onInvite}>
              <InviteIcon size={16} />
              {isPhone ? <span className="visually-hidden">Invite</span> : 'Invite'}
            </button>
          )}
          {!isPhone && (
            <button type="button" className="button button--solid" onClick={onAddDate}>
              <PlusIcon /> Add date
            </button>
          )}
          <button type="button" className="icon-button" aria-label="Notifications" title="Notifications" onClick={onNotifications}>
            <BellIcon />
          </button>
          <button type="button" className="icon-button" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
            <SignOutIcon />
          </button>
        </div>
      </div>
      {isPhone && filterButtons}
    </header>
  );
}
