import { useState, useEffect } from 'react';

/**
 * useCountUp Hook (Animation A12)
 * Smoothly animates a numeric value from 0 to the target number once when mounted.
 * Throttles state commits to avoid excessive re-renders during initial page paint.
 * Instantly renders final value if prefers-reduced-motion is active.
 */
export function useCountUp(targetNumber: number, duration: number = 1600): number {
  const [count, setCount] = useState<number>(targetNumber);

  useEffect(() => {
    const isReduced =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    if (isReduced || !targetNumber || targetNumber <= 0) {
      setCount(targetNumber);
      return;
    }

    setCount(0);
    let startTimestamp: number | null = null;
    let lastEmitTime = 0;
    let lastValue = -1;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(targetNumber * eased);

      if (progress >= 1) {
        if (lastValue !== targetNumber) {
          setCount(targetNumber);
        }
        return;
      }

      if (timestamp - lastEmitTime >= 48 && nextVal !== lastValue) {
        lastEmitTime = timestamp;
        lastValue = nextVal;
        setCount(nextVal);
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [targetNumber, duration]);

  return count;
}
