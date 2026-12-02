import { motion, useReducedMotion } from 'motion/react';
import { MAC_HELPER_URL } from './TopNav';

export function SetupSection() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section className="chapter chapter-paper" id="setup">
      <div className="wrap">
        <motion.div
          className="section-head"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
        >
          <h2 className="display-lg title-has-pill">
            Zero accounts. <span className="pin-pill">One PIN.</span> Straight to your Mac.
          </h2>
          <p className="section-sub">
            Direct end-to-end encryption between your devices, no cloud servers in the middle, and
            automatic reconnect.
          </p>
        </motion.div>

        <ol className="setup-cards">
          <motion.li
            className="setup-card"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
          >
            <span className="setup-num setup-num-cobalt" aria-hidden="true">
              1
            </span>
            <div className="setup-card-copy">
              <h3>Get the free Mac helper</h3>
              <p>
                Install <a href={MAC_HELPER_URL}>Traversal Host</a> on any Mac running macOS 14 or
                later.
              </p>
            </div>
          </motion.li>

          <motion.li
            className="setup-card"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          >
            <span className="setup-num setup-num-vermilion" aria-hidden="true">
              2
            </span>
            <div className="setup-card-copy">
              <h3>Type the one-time PIN</h3>
              <p>
                Pick your Mac on iPhone or iPad and enter the code shown on your Mac screen.
              </p>
            </div>
          </motion.li>

          <motion.li
            className="setup-card"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.36, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          >
            <span className="setup-num setup-num-ink" aria-hidden="true">
              3
            </span>
            <div className="setup-card-copy">
              <h3>Home Wi-Fi, or anywhere with Tailscale</h3>
              <p>
                Zero router setup. Connects right away at home, or from across the world with free{' '}
                <a href="https://tailscale.com" rel="noopener">
                  Tailscale
                </a>
                .
              </p>
            </div>
          </motion.li>
        </ol>
      </div>
    </section>
  );
}
