import { Fragment, useState, type KeyboardEvent } from 'react';

interface ShortcutSpec {
  id: string;
  symbol?: string;
  keyLabel: string;
  chordKeys: readonly string[];
  actionTitle: string;
  actionDetail: string;
}

const SHORTCUT_SPECS: readonly ShortcutSpec[] = [
  {
    id: 'cmd',
    symbol: '⌘',
    keyLabel: 'Command',
    chordKeys: ['⌘', 'Space'],
    actionTitle: 'Open Spotlight or run any app shortcut',
    actionDetail:
      'Trigger Spotlight, save files, switch tabs, or run Command shortcuts from your thumb.'
  },
  {
    id: 'opt',
    symbol: '⌥',
    keyLabel: 'Option',
    chordKeys: ['⌥', '⌘', 'esc'],
    actionTitle: 'Force quit a frozen Mac window',
    actionDetail:
      'Unstick unresponsive apps or inspect alternate macOS menu items from anywhere.'
  },
  {
    id: 'ctrl',
    symbol: '⌃',
    keyLabel: 'Control',
    chordKeys: ['⌃', '↑'],
    actionTitle: 'Jump across Mission Control and spaces',
    actionDetail:
      'Send terminal signals like Control + C or fan out every open window on your Mac.'
  },
  {
    id: 'shift',
    symbol: '⇧',
    keyLabel: 'Shift',
    chordKeys: ['⇧', '⌘', '4'],
    actionTitle: 'Capture screenshots and multi-select',
    actionDetail:
      'Pair Shift with Command, Option, or arrow keys for precise selections and captures.'
  },
  {
    id: 'esc',
    symbol: '⎋',
    keyLabel: 'Escape',
    chordKeys: ['esc'],
    actionTitle: 'Dismiss dialogs or exit full screen',
    actionDetail:
      'Always one tap away whenever iOS hides the physical Escape key.'
  },
  {
    id: 'fn',
    keyLabel: 'F1 to F12',
    chordKeys: ['F11'],
    actionTitle: 'Full function row on demand',
    actionDetail:
      'Show Desktop, control media, or trigger Xcode and browser developer keys.'
  },
  {
    id: 'arrows',
    keyLabel: '← ↑ ↓ →',
    chordKeys: ['⌥', '→'],
    actionTitle: 'Step through code, cells, and timelines',
    actionDetail:
      'Jump word by word, nudge cursors, or scrub video frames without fat-fingering.'
  }
];

interface CapabilityCard {
  title: string;
  body: string;
}

const CAPABILITY_CARDS: readonly CapabilityCard[] = [
  {
    title: 'Up to 120 fps video with Mac audio',
    body: 'Scroll timelines, hear Mac alerts and playback, and read dense terminal or menu bar text cleanly.'
  },
  {
    title: 'Trackpad gestures and Bluetooth gear',
    body: 'Tap to click, drag two fingers to scroll or right-click, pinch to zoom, or pair a keyboard and mouse.'
  },
  {
    title: 'Shared clipboard in both directions',
    body: 'Copy text, links, or images on your iPhone and paste straight onto your Mac, or bring files back.'
  },
  {
    title: 'Multiple Macs, spaces, and Touch Mode',
    body: 'Spin up fresh macOS desktops and swipe between every Mac you own. Direct Touch Mode is coming soon.'
  }
];

export function CapabilitiesSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % SHORTCUT_SPECS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + SHORTCUT_SPECS.length) % SHORTCUT_SPECS.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = SHORTCUT_SPECS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveIndex(next);
    const btn = document.getElementById(`key-tab-${SHORTCUT_SPECS[next].id}`);
    btn?.focus();
  };

  return (
    <section className="chapter chapter-ink" id="closeup">
      <div className="wrap">
        <div className="ink-head">
          <h2 className="display-lg">Every Mac shortcut and gesture, built for your thumbs.</h2>
          <p className="ink-sub">
            iOS keyboards leave out half of a Mac keyboard. Traversal puts every modifier,
            function key, and trackpad gesture right at the bottom of your screen.
          </p>
        </div>

        <div className="console-panel" aria-label="Interactive Mac key bar preview">
          <div className="console-keybar" role="tablist" aria-label="Mac shortcut keys">
            {SHORTCUT_SPECS.map((spec, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={spec.id}
                  id={`key-tab-${spec.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="console-readout-panel"
                  tabIndex={isActive ? 0 : -1}
                  className={`keycap-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                >
                  {spec.symbol && (
                    <span className="keycap-symbol" aria-hidden="true">
                      {spec.symbol}
                    </span>
                  )}
                  <span>{spec.keyLabel}</span>
                </button>
              );
            })}
          </div>

          <div
            id="console-readout-panel"
            role="tabpanel"
            aria-labelledby={`key-tab-${SHORTCUT_SPECS[activeIndex].id}`}
            className="console-readout"
            aria-live="polite"
          >
            {SHORTCUT_SPECS.map((spec, idx) => {
              const isVisible = idx === activeIndex;
              return (
                <div
                  key={spec.id}
                  className={`console-readout-inner${isVisible ? ' is-visible' : ''}`}
                  aria-hidden={!isVisible}
                >
                  <div className="console-chord-group" aria-label="Example shortcut">
                    {spec.chordKeys.map((keyText, keyIdx) => (
                      <Fragment key={keyText}>
                        {keyIdx > 0 && (
                          <span className="chord-plus" aria-hidden="true">
                            +
                          </span>
                        )}
                        <kbd className="hw-key">{keyText}</kbd>
                      </Fragment>
                    ))}
                  </div>
                  <div className="console-copy">
                    <h3>{spec.actionTitle}</h3>
                    <p>{spec.actionDetail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <ul className="spec-grid">
          {CAPABILITY_CARDS.map((card) => (
            <li key={card.title} className="spec-cell">
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
