interface MomentItem {
  question: string;
  answer: string;
}

const MOMENTS: readonly MomentItem[] = [
  {
    question: 'Forgot a file on your Desktop?',
    answer: 'Send it from the street.'
  },
  {
    question: 'Long build or download running?',
    answer: 'Check in from the kitchen.'
  },
  {
    question: 'Need a Mac-only app?',
    answer: 'Open it from the couch.'
  },
  {
    question: "Something froze while you're out?",
    answer: 'Fix it in ten seconds.'
  }
];

export function EverydayMoments() {
  return (
    <section className="chapter chapter-vermilion" id="moments">
      <div className="wrap">
        <div className="vermilion-head">
          <h2 className="display-lg">Skip the walk back to your desk.</h2>
        </div>

        <ul className="moments-grid">
          {MOMENTS.map((item) => (
            <li key={item.question} className="moments-cell">
              <span className="k-question">{item.question}</span>
              <span className="k-answer">{item.answer}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
