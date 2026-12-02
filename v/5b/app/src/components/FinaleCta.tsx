import { motion, useReducedMotion } from 'motion/react';
import { AppleGlyph } from './HeroShowcase';
import { APP_STORE_URL, MAC_HELPER_URL } from './TopNav';

export function FinaleCta() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section className="chapter chapter-blue finale" id="cta">
      <motion.div
        className="wrap finale-inner"
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="finale-lead">
          <img
            className="closing-icon"
            src="../../assets/icon-512.png"
            width={84}
            height={84}
            alt="Traversal app icon"
            decoding="async"
          />
          <h2 className="display-lg finale-title">
            <span className="nowrap">Your desk stays home.</span>
            <br />
            <span className="nowrap">You don&apos;t have to.</span>
          </h2>
        </div>

        <div className="finale-actions">
          <a className="btn-paper" href={APP_STORE_URL}>
            <AppleGlyph />
            <span>Download on the App Store</span>
          </a>
          <a className="link-on-blue" href={MAC_HELPER_URL}>
            <span>Get the Mac helper</span>
            <span className="link-arrow" aria-hidden="true">
              &rarr;
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
