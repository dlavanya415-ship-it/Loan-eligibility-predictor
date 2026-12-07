import { useEffect, useRef, useState } from 'react';

export function useAnimatedNumber(target: number, durationMs = 200): number {
  const [display, setDisplay] = useState<number>(target);
  const previousRef = useRef<number>(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setDisplay(0);
      previousRef.current = 0;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || durationMs <= 0) {
      setDisplay(target);
      previousRef.current = target;
      return;
    }

    const startValue = previousRef.current;
    const delta = target - startValue;
    if (Math.abs(delta) < 0.01) {
      setDisplay(target);
      previousRef.current = target;
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // cubic-bezier ease-out approximation
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + delta * eased;
      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
        setDisplay(target);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      previousRef.current = target;
    };
  }, [target, durationMs]);

  return display;
}
