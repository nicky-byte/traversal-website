import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useFrameScrubber } from '../hooks/useFrameScrubber';
import { APP_STORE_URL, MAC_HELPER_URL } from './TopNav';

export function AppleGlyph() {
  return (
    <svg
      className="apple-mark"
      viewBox="0 0 17 20"
      width={16}
      height={19}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M13.55 10.57c-.02-2.16 1.76-3.2 1.84-3.25-1-1.47-2.56-1.67-3.11-1.69-1.32-.14-2.59.78-3.26.78-.68 0-1.71-.76-2.82-.74-1.45.02-2.79.84-3.53 2.14-1.51 2.62-.39 6.49 1.08 8.62.72 1.04 1.57 2.21 2.7 2.17 1.08-.04 1.49-.7 2.8-.7 1.3 0 1.68.7 2.82.68 1.17-.02 1.91-1.06 2.62-2.1.82-1.2 1.16-2.37 1.18-2.43-.03-.01-2.3-.88-2.32-3.48zM11.4 4.21c.6-.73 1-1.74.89-2.75-.86.04-1.91.57-2.53 1.3-.55.64-1.04 1.67-.91 2.66.96.07 1.95-.49 2.55-1.21z"
      />
    </svg>
  );
}

export function HeroShowcase() {
  const reducedMotion = Boolean(useReducedMotion());
  const heroRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);

  const { canvasReady } = useFrameScrubber({
    heroRef,
    trackRef,
    canvasRef,
    posterRef,
    reducedMotion
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.4
  });

  const phoneScale = useTransform(smoothProgress, [0, 0.25, 1], [0.975, 1, 1]);

  return (
    <section ref={heroRef} className="chapter chapter-blue hero" id="top">
      <div className="wrap hero-grid">
        <motion.div
          className="hero-copy"
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
        >
          <h1 className="display-xl hero-title">
            Your Mac just learned how to fit <span className="nowrap">in your jeans.</span>
          </h1>
          <p className="hero-lede">
            Never used remote desktop? Traversal puts your Mac&apos;s real, live screen on your
            iPhone and iPad.
          </p>
          <div className="cta-row">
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

        <div ref={trackRef} className="hero-scrub-track">
          <figure className="hero-stage">
            <motion.div
              className="hero-phone-wrap"
              style={reducedMotion ? undefined : { scale: phoneScale }}
            >
              <div className="hero-phone-bezel">
                <div className="hero-phone-screen">
                  <img
                    ref={posterRef}
                    className="hero-scrub-poster"
                    src="./frames/f00.webp"
                    width={540}
                    height={1174}
                    alt="Traversal on iPhone: your Mac sits live on Home, then expands full screen as you scroll."
                    decoding="sync"
                    fetchPriority="high"
                  />
                  <canvas
                    ref={canvasRef}
                    className={`hero-scrub-canvas${canvasReady ? ' is-ready' : ''}`}
                    width={540}
                    height={1174}
                    aria-hidden="true"
                  />
                </div>
                <img
                  className="bezel-overlay"
                  src="./bezel-iphone-white.webp"
                  width={1311}
                  height={2708}
                  alt=""
                  aria-hidden="true"
                  decoding="sync"
                  fetchPriority="high"
                />
              </div>
            </motion.div>
          </figure>
        </div>
      </div>
    </section>
  );
}
