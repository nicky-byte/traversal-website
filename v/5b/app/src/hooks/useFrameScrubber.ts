import { useEffect, useState, type RefObject } from 'react';

const TOTAL_FRAMES = 73;

interface ScrubBeat {
  start: number;
  end: number;
  fStart: number;
  fEnd: number;
}

const HERO_BEATS: readonly ScrubBeat[] = [
  { start: 0.0, end: 0.14, fStart: 0, fEnd: 5 },
  { start: 0.14, end: 0.42, fStart: 6, fEnd: 24 },
  { start: 0.42, end: 0.68, fStart: 24, fEnd: 54 },
  { start: 0.68, end: 0.86, fStart: 55, fEnd: 72 }
];

function frameUrl(idx: number): string {
  const num = idx < 10 ? '0' + String(idx) : String(idx);
  return `./frames/f${num}.webp`;
}

function progressToFrame(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 0.86) return 72;
  for (const beat of HERO_BEATS) {
    if (clamped <= beat.end) {
      const local = (clamped - beat.start) / Math.max(0.001, beat.end - beat.start);
      return Math.round(beat.fStart + local * (beat.fEnd - beat.fStart));
    }
  }
  return 72;
}

interface UseFrameScrubberOptions {
  heroRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  posterRef: RefObject<HTMLImageElement | null>;
  reducedMotion: boolean;
}

export function useFrameScrubber({
  heroRef,
  trackRef,
  canvasRef,
  posterRef,
  reducedMotion
}: UseFrameScrubberOptions): { canvasReady: boolean } {
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setCanvasReady(false);
      return;
    }

    let cancelled = false;
    const twoColQuery = window.matchMedia('(min-width: 640px) and (min-height: 500px)');
    const frames: Array<HTMLImageElement | null> = new Array(TOTAL_FRAMES).fill(null);
    const loadedFlags: boolean[] = new Array(TOTAL_FRAMES).fill(false);
    let lastDrawnFrame = -1;
    let readySignaled = false;

    const scrub = {
      target: 0,
      current: 0,
      rafId: 0
    };

    const findNearestLoaded = (targetIdx: number): number => {
      if (loadedFlags[targetIdx]) return targetIdx;
      for (let d = 1; d < TOTAL_FRAMES; d += 1) {
        const lo = targetIdx - d;
        const hi = targetIdx + d;
        if (lo >= 0 && loadedFlags[lo]) return lo;
        if (hi < TOTAL_FRAMES && loadedFlags[hi]) return hi;
      }
      return -1;
    };

    const drawFrame = (targetIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIdx));
      const best = findNearestLoaded(clamped);
      if (best === -1) return;

      if (best !== lastDrawnFrame) {
        const img = frames[best];
        if (!img) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        lastDrawnFrame = best;
      }

      if (!readySignaled) {
        readySignaled = true;
        setCanvasReady(true);
      }
    };

    const getScrubBounds = () => {
      const scrollY = window.scrollY || 0;
      const viewportH = window.innerHeight || 844;
      const heroEl = heroRef.current;
      const trackEl = trackRef.current;

      if (twoColQuery.matches && heroEl) {
        const rect = heroEl.getBoundingClientRect();
        const startY = scrollY + rect.top;
        const endY = startY + Math.max(1, rect.height - viewportH);
        return { startY, endY };
      }

      if (trackEl) {
        const rect = trackEl.getBoundingClientRect();
        const trackTop = scrollY + rect.top;
        const startY = Math.max(0, trackTop - viewportH * 0.42);
        const endY = trackTop + Math.max(1, rect.height - viewportH);
        return { startY, endY };
      }

      return { startY: 0, endY: 1200 };
    };

    const stepScrub = () => {
      scrub.rafId = 0;
      if (cancelled) return;

      const delta = scrub.target - scrub.current;
      scrub.current += delta * 0.32;
      if (Math.abs(delta) < 0.0005) {
        scrub.current = scrub.target;
      }

      drawFrame(progressToFrame(scrub.current));

      if (Math.abs(scrub.target - scrub.current) > 0.0005) {
        scrub.rafId = window.requestAnimationFrame(stepScrub);
      }
    };

    const wakeScrub = () => {
      if (scrub.rafId !== 0 || cancelled) return;
      scrub.rafId = window.requestAnimationFrame(stepScrub);
    };

    let scrollPending = false;
    const syncScroll = () => {
      scrollPending = false;
      if (cancelled) return;
      const { startY, endY } = getScrubBounds();
      const raw = ((window.scrollY || 0) - startY) / Math.max(1, endY - startY);
      scrub.target = Math.max(0, Math.min(1, raw));
      wakeScrub();
    };

    const onScrollOrResize = () => {
      if (scrollPending) return;
      scrollPending = true;
      window.requestAnimationFrame(syncScroll);
    };

    const loadFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled || loadedFlags[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) {
            resolve();
            return;
          }
          frames[idx] = img;
          loadedFlags[idx] = true;
          const curTarget = progressToFrame(scrub.current);
          if (lastDrawnFrame === -1 || Math.abs(idx - curTarget) <= 4) {
            lastDrawnFrame = -1;
            drawFrame(curTarget);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameUrl(idx);
      });

    const preloadAll = async () => {
      const poster = posterRef.current;
      if (poster) {
        if (poster.complete && poster.naturalWidth > 0) {
          frames[0] = poster;
          loadedFlags[0] = true;
          drawFrame(progressToFrame(scrub.current));
        } else {
          poster.addEventListener(
            'load',
            () => {
              if (!cancelled && poster.naturalWidth > 0) {
                frames[0] = poster;
                loadedFlags[0] = true;
                drawFrame(progressToFrame(scrub.current));
              }
            },
            { once: true }
          );
        }
      }

      const tier1 = [6, 12, 18, 24, 34, 46, 56, 64, 72];
      const tier2: number[] = [];
      const tier3: number[] = [];
      const seen = new Set<number>([0, ...tier1]);

      for (let i = 0; i < TOTAL_FRAMES; i += 2) {
        if (!seen.has(i)) {
          tier2.push(i);
          seen.add(i);
        }
      }
      for (let i = 0; i < TOTAL_FRAMES; i += 1) {
        if (!seen.has(i)) {
          tier3.push(i);
        }
      }

      await Promise.all(tier1.map(loadFrame));

      const runBatches = async (arr: number[], batchSize: number) => {
        for (let i = 0; i < arr.length; i += batchSize) {
          if (cancelled) return;
          await Promise.all(arr.slice(i, i + batchSize).map(loadFrame));
        }
      };

      await runBatches(tier2, 8);
      await runBatches(tier3, 10);
    };

    void preloadAll();
    syncScroll();

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      cancelled = true;
      if (scrub.rafId !== 0) {
        window.cancelAnimationFrame(scrub.rafId);
      }
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [heroRef, trackRef, canvasRef, posterRef, reducedMotion]);

  return { canvasReady: canvasReady && !reducedMotion };
}
