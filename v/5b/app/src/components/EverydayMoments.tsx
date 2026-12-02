import { motion, useReducedMotion } from 'motion/react';

interface MomentItem {
  question: string;
  answer: string;
}

const MOMENTS: readonly MomentItem[] = [
  {
    question: 'Forgot the file on your Desktop?',
    answer: 'Send it from the street.'
  },
  {
    question: 'Big download running?',
    answer: 'Peek from the kitchen.'
  },
  {
    question: 'Need that Mac-only app?',
    answer: 'Open it in bed.'
  },
  {
    question: 'Something got stuck?',
    answer: 'Fix it in ten seconds.'
  }
];

export function EverydayMoments() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section className="chapter chapter-vermilion" id="moments">
      <div className="wrap">
        <motion.div
          className="vermilion-head"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
        >
          <h2 className="display-lg vermilion-title">
            All those annoying trips back to your desk?{' '}
            <motion.span
              className="gone-pill"
              initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.08 }}
            >
              Gone.
            </motion.span>
          </h2>
        </motion.div>

        <ul className="moments-cards">
          {MOMENTS.map((item, idx) => (
            <motion.li
              key={item.question}
              className="moment-card"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: 0.36,
                delay: idx * 0.04,
                ease: [0.23, 1, 0.32, 1]
              }}
            >
              <span className="moment-q">{item.question}</span>
              <span className="moment-a">{item.answer}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
