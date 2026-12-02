import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SpaceOption {
  id: string;
  label: string;
  detail: string;
}

const SPACE_OPTIONS: readonly SpaceOption[] = [
  {
    id: 'mbp',
    label: 'MacBook Pro',
    detail: 'Main Desktop · Live on Home at up to 120 fps'
  },
  {
    id: 'studio',
    label: 'Mac Studio',
    detail: 'Desk Mac · Swipe sideways on Home to switch'
  },
  {
    id: 'space',
    label: '+ New Space',
    detail: 'Fresh macOS Desktop · Created in one tap'
  }
];

export function HowItWorksBento() {
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedSpace, setSelectedSpace] = useState<string>('mbp');

  return (
    <section className="chapter chapter-paper" id="how">
      <div className="wrap">
        <motion.div
          className="section-head"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
        >
          <h2 className="display-lg">Remote desktop, minus the nerd stuff.</h2>
          <p className="section-sub">
            Your Mac stays on your desk and streams its live screen straight to your phone, with
            nothing to sync or copy over first.
          </p>
        </motion.div>

        <div className="how-bento">
          {/* Featured Obsidian Macro Card */}
          <motion.article
            className="bento-surface bento-obsidian how-card-main"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="macro-well macro-dock-well">
              <img
                className="macro-dock-img"
                src="../../assets/media/close-dock.webp"
                width={900}
                height={1000}
                alt="Close-up of Traversal Home showing your Mac's real Dock apps and instant search button."
                decoding="async"
              />
            </div>
            <div className="bento-pad">
              <h3>Open Traversal and your Mac is already live on Home.</h3>
              <p>
                Tap any Dock app or search your Mac by name to jump straight to what is running on
                your desk.
              </p>
            </div>
          </motion.article>

          {/* Elevated White Performance Card */}
          <motion.article
            className="bento-surface bento-white how-card-speed"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="speed-visual" aria-hidden="true">
              <span className="speed-number">120</span>
              <span className="speed-unit">fps</span>
              <div className="speed-tags">
                <span>Full Mac audio</span>
                <span>Sharp small text</span>
                <span>ProMotion ready</span>
              </div>
            </div>
            <div className="bento-pad-compact">
              <h3>Feels like sitting right in front of it.</h3>
              <p>
                Fluid motion up to 120 frames a second, real Mac sound, and razor-sharp text for
                menus, timelines, and code.
              </p>
            </div>
          </motion.article>

          {/* Full-Width Electric Cobalt Multi-Mac & Spaces Card */}
          <motion.article
            className="bento-surface bento-cobalt how-card-spaces"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="spaces-copy">
              <h3>Every Mac you own, plus fresh desktops.</h3>
              <p>
                Keep your home Mac and work MacBook side by side on Home, or spin up an extra
                macOS Space in one tap.
              </p>
            </div>

            <div className="spaces-widget">
              <div className="spaces-tabs" role="tablist" aria-label="Switch Macs and desktops">
                {SPACE_OPTIONS.map((opt) => {
                  const isActive = opt.id === selectedSpace;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`space-tab${isActive ? ' is-active' : ''}`}
                      onClick={() => setSelectedSpace(opt.id)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="space-pill"
                          className="space-tab-bg"
                          transition={
                            reducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', duration: 0.3, bounce: 0 }
                          }
                        />
                      )}
                      <span className="space-tab-text">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="spaces-status" aria-live="polite">
                {SPACE_OPTIONS.map((opt) => (
                  <span
                    key={opt.id}
                    className={`spaces-status-line${opt.id === selectedSpace ? ' is-visible' : ''}`}
                    aria-hidden={opt.id !== selectedSpace}
                  >
                    {opt.detail}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
