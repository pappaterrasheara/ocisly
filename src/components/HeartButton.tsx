import { HeartIcon } from './Icons';

interface Props {
  isOn: boolean;
  title: string;
  onToggle: () => void;
}

// White outline when off, solid pink when on.
export function HeartButton({ isOn, title, onToggle }: Props) {
  return (
    <button
      type="button"
      className={`icon-button heart ${isOn ? 'heart--on' : ''}`}
      aria-pressed={isOn}
      aria-label={isOn ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
      onClick={onToggle}
    >
      <HeartIcon filled={isOn} />
    </button>
  );
}
