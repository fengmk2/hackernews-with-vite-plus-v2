import type { StoryType } from '../api';

interface HeaderProps {
  currentType: StoryType;
  onNavClick: (type: StoryType) => void;
}

const NAV_ITEMS: { type: StoryType; label: string }[] = [
  { type: 'top', label: 'top' },
  { type: 'new', label: 'new' },
  { type: 'best', label: 'best' },
  { type: 'ask', label: 'ask' },
  { type: 'show', label: 'show' },
  { type: 'job', label: 'jobs' },
];

export function Header({ currentType, onNavClick }: HeaderProps) {
  return (
    <header className="header">
      <a href="#" className="header-logo">
        Y
      </a>
      <nav className="header-nav">
        <strong>Hacker News</strong>
        {NAV_ITEMS.map(({ type, label }) => (
          <a
            key={type}
            href={`#${type}`}
            className={currentType === type ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onNavClick(type);
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
