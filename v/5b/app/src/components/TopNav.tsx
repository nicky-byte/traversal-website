import { motion, useReducedMotion } from 'motion/react';
import type { SectionId } from '../hooks/useActiveSection';

export const APP_STORE_URL = 'https://apps.apple.com/app/id6841458541';
export const MAC_HELPER_URL = 'https://nicky-byte.github.io/traversal-support/download.html';

interface NavItem {
  id: SectionId;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'how', label: 'How it works' },
  { id: 'moments', label: 'Everyday' },
  { id: 'closeup', label: 'Controls' },
  { id: 'setup', label: 'Setup' }
];

interface TopNavProps {
  activeSection: SectionId | null;
}

export function TopNav({ activeSection }: TopNavProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <header className="top-nav">
      <div className="wrap nav-inner">
        <a className="brand" href="#top" aria-label="Traversal, back to top">
          <img
            className="brand-icon"
            src="../../assets/icon.png"
            width={24}
            height={24}
            alt=""
          />
          <span>Traversal</span>
        </a>

        <nav className="nav-links" aria-label="Page sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', duration: 0.28, bounce: 0 }
                    }
                  />
                )}
              </a>
            );
          })}
        </nav>

        <a className="nav-download" href={APP_STORE_URL}>
          Download
        </a>
      </div>
    </header>
  );
}
