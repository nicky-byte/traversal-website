import { useEffect, useState } from 'react';

const SECTION_IDS = ['how', 'moments', 'closeup', 'setup'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function useActiveSection(): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    let rafPending = false;

    const evaluate = () => {
      rafPending = false;
      const probeY = 124;
      const ctaEl = document.getElementById('cta');

      if (ctaEl !== null && ctaEl.getBoundingClientRect().top <= probeY) {
        setActive(null);
        return;
      }

      let nextActive: SectionId | null = null;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          nextActive = id;
          break;
        }
      }
      setActive(nextActive);
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return active;
}
