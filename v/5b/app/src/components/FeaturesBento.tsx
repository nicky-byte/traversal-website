import { useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface KeyPreview {
  id: string;
  cap: string;
  combo: string;
  effect: string;
}

const KEY_PREVIEWS: readonly KeyPreview[] = [
  {
    id: 'cmd',
    cap: '⌘ Command',
    combo: '⌘ + Space',
    effect: 'Opens Spotlight search or runs any Mac app shortcut'
  },
  {
    id: 'opt',
    cap: '⌥ Option',
    combo: '⌥ + ⌘ + esc',
    effect: 'Force quits a frozen Mac window from anywhere'
  },
  {
    id: 'ctrl',
    cap: '⌃ Control',
    combo: '⌃ + ↑',
    effect: 'Fans out every open Mac window in Mission Control'
  },
  {
    id: 'shift',
    cap: '⇧ Shift',
    combo: '⇧ + ⌘ + 4',
    effect: 'Captures screenshots or extends text selections'
  },
  {
    id: 'esc',
    cap: 'esc',
    combo: 'esc',
    effect: 'Closes dialogs or exits full screen in one tap'
  },
  {
    id: 'fn',
    cap: 'F1 to F12',
    combo: 'F11',
    effect: 'Shows Desktop or triggers media and developer keys'
  },
  {
    id: 'arrows',
    cap: '← ↑ ↓ →',
    combo: '⌥ + →',
    effect: 'Steps word by word through code, cells, and timelines'
  }
];

export function FeaturesBento() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeKeyIdx, setActiveKeyIdx] = useState<number>(0);

  const onKeyCapNav = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % KEY_PREVIEWS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + KEY_PREVIEWS.length) % KEY_PREVIEWS.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = KEY_PREVIEWS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveKeyIdx(next);
    document.getElementById(`mk-key-${KEY_PREVIEWS[next].id}`)?.focus();
  };

  return (
    <section className="chapter chapter-ink" id="closeup">
      <div className="wrap">
        <motion.div
          className="ink-head"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
        >
          <h2 className="display-lg">
            Pocket screen.
            <br />
            <span className="nowrap">Full-strength</span> Mac.
          </h2>
        </motion.div>

        <div className="features-bento">
          {/* Span-7 Card: Quick Type Macro + Interactive Magic Keyboard Strip */}
          <motion.article
            className="dark-card feat-card-keys"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="macro-well macro-type-well">
              <img
                className="macro-type-img"
                src="../../assets/media/close-type.webp"
                width={900}
                height={1000}
                alt="Close-up of the macOS Dock directly above Traversal's Type to Mac bar, blue Send button, and Command key button."
                decoding="async"
              />
            </div>

            <div className="dark-card-body">
              <h3>Type fast, or hit any Mac key.</h3>
              <p>
                Write in the bottom bar with iOS autocorrect and tap Send, or tap any Mac modifier
                and function key below to preview.
              </p>

              <div className="mk-row" role="tablist" aria-label="Supported Mac keys">
                {KEY_PREVIEWS.map((item, idx) => {
                  const isActive = idx === activeKeyIdx;
                  return (
                    <button
                      key={item.id}
                      id={`mk-key-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`mk-cap${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveKeyIdx(idx)}
                      onKeyDown={(e) => onKeyCapNav(e, idx)}
                    >
                      {item.cap}
                    </button>
                  );
                })}
              </div>

              <div className="mk-readout" aria-live="polite">
                {KEY_PREVIEWS.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`mk-readout-line${idx === activeKeyIdx ? ' is-visible' : ''}`}
                    aria-hidden={idx !== activeKeyIdx}
                  >
                    <kbd className="mk-chord">{item.combo}</kbd>
                    <span>{item.effect}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>

          {/* Span-5 Card: Quiet Popover Menu Macro */}
          <motion.article
            className="dark-card feat-card-menu"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="macro-well macro-menu-well">
              <img
                className="macro-menu-img"
                src="../../assets/media/close-menu.webp"
                width={900}
                height={1000}
                alt="Traversal popover menu open over macOS showing Touch Mode, Desktops, Home, and Mac Controls."
                decoding="async"
              />
            </div>

            <div className="dark-card-body">
              <h3>Controls stay out of the way.</h3>
              <p>
                One quiet button opens Search Apps, Keyboard, Desktops, and Mac Controls. The rest
                of the time, the screen is all Mac.
              </p>
            </div>
          </motion.article>

          {/* Bottom Row: 3 Sculpted Dark Capability Cards */}
          <motion.article
            className="dark-card feat-card-third"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="dark-card-compact">
              <h3>Your screen is the trackpad.</h3>
              <p>
                Tap to click, two fingers to scroll or right click, pinch to zoom, or pair
                Bluetooth keyboards and mice.
              </p>
            </div>
          </motion.article>

          <motion.article
            className="dark-card feat-card-third"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, delay: 0.04, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="dark-card-compact">
              <h3>One clipboard, both ways.</h3>
              <p>
                Copy text, links, or images on your phone and paste on your Mac, or the other way
                round.
              </p>
            </div>
          </motion.article>

          <motion.article
            className="dark-card feat-card-third"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="dark-card-compact">
              <h3 className="title-with-pill">
                <span>Touch Mode</span>
                <span className="pill-soon">Coming soon</span>
              </h3>
              <p>
                Tap, drag, and pinch macOS directly with your fingers like a native touchscreen
                Mac.
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
