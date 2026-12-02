import { useEffect, useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface TourSlide {
  id: string;
  tabLabel: string;
  title: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
}

const TOUR_SLIDES: readonly TourSlide[] = [
  {
    id: 'dock',
    tabLabel: 'Home',
    title: 'Your Mac, already live on Home.',
    body: 'Open Traversal to see your active desktop right away, then launch any Dock app or search by name.',
    imageSrc: '../../assets/media/close-dock.webp',
    imageAlt:
      "Close-up of Traversal Home showing your live Mac window above native iPhone launcher icons for your Mac's Dock apps and search."
  },
  {
    id: 'type',
    tabLabel: 'Quick Type',
    title: 'Type at thumb speed, send once.',
    body: 'Write full sentences with normal iOS autocorrect in the bottom bar and send them in one tap.',
    imageSrc: '../../assets/media/close-type.webp',
    imageAlt:
      "Close-up of your Mac's Dock above Traversal's Type to Mac bar, blue Send button, and Command modifier button."
  },
  {
    id: 'controls',
    tabLabel: 'Controls',
    title: 'Spaces and Mac controls in reach.',
    body: 'Jump between macOS desktops, pull up the keyboard, or switch input modes without covering your work.',
    imageSrc: '../../assets/media/close-menu.webp',
    imageAlt:
      'Close-up of Traversal menu popover showing Search Apps, Keyboard, Touch Mode, Desktops, Home, and Mac Controls.'
  }
];

export function WorkspaceTour() {
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = Boolean(useReducedMotion());
  const currentSlide = TOUR_SLIDES[activeIdx];

  useEffect(() => {
    for (const slide of TOUR_SLIDES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.imageSrc;
    }
  }, []);

  const handleKeyNav = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
    idPrefix: string
  ) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % TOUR_SLIDES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + TOUR_SLIDES.length) % TOUR_SLIDES.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = TOUR_SLIDES.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveIdx(next);
    const btn = document.getElementById(`${idPrefix}-${TOUR_SLIDES[next].id}`);
    btn?.focus();
  };

  return (
    <section className="chapter chapter-paper" id="how">
      <div className="wrap">
        <div className="section-head">
          <h2 className="display-lg">Remote desktop, minus the nerd stuff.</h2>
          <p className="section-sub">
            Nothing to sync or copy over first. Your Mac stays on your desk and streams live.
          </p>
        </div>

        <div className="tour-layout">
          <div className="tour-stage-col">
            <div className="tour-pill-bar" role="tablist" aria-label="Traversal screen views">
              {TOUR_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={slide.id}
                    id={`tour-pill-${slide.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls="tour-capture-panel"
                    tabIndex={isSelected ? 0 : -1}
                    className={`tour-pill-btn${isSelected ? ' is-selected' : ''}`}
                    onClick={() => setActiveIdx(idx)}
                    onKeyDown={(e) => handleKeyNav(e, idx, 'tour-pill')}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="tour-segment-bg"
                        className="tour-pill-active-bg"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', duration: 0.28, bounce: 0 }
                        }
                      />
                    )}
                    <span className="tour-pill-label">{slide.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <figure
              id="tour-capture-panel"
              role="tabpanel"
              aria-label={currentSlide.tabLabel}
              className="tour-frame-viewport"
            >
              {TOUR_SLIDES.map((slide, idx) => {
                const isVisible = idx === activeIdx;
                return (
                  <img
                    key={slide.id}
                    className={`tour-capture-img${isVisible ? ' is-visible' : ''}`}
                    src={slide.imageSrc}
                    width={900}
                    height={1000}
                    alt={slide.imageAlt}
                    aria-hidden={!isVisible}
                    decoding="async"
                  />
                );
              })}
            </figure>

            <div className="tour-mobile-caption" aria-live="polite">
              {TOUR_SLIDES.map((slide, idx) => {
                const isVisible = idx === activeIdx;
                return (
                  <div
                    key={slide.id}
                    className={`tour-mobile-caption-item${isVisible ? ' is-visible' : ''}`}
                    aria-hidden={!isVisible}
                  >
                    <h3>{slide.title}</h3>
                    <p>{slide.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tour-list" role="tablist" aria-label="Traversal screen views">
            {TOUR_SLIDES.map((slide, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={slide.id}
                  id={`tour-row-${slide.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="tour-capture-panel"
                  tabIndex={isSelected ? 0 : -1}
                  className={`tour-row${isSelected ? ' is-selected' : ''}`}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => handleKeyNav(e, idx, 'tour-row')}
                >
                  <span className="tour-row-title">{slide.title}</span>
                  <span className="tour-row-body">{slide.body}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
