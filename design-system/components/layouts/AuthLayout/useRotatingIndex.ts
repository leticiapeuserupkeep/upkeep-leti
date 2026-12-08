import { useEffect, useState } from 'react';

/**
 * Cycles `0..length-1` on an interval. Safe for length <= 1.
 */
export const useRotatingIndex = (
  length: number,
  intervalMs: number,
): number => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [length]);

  useEffect(() => {
    if (length <= 1) return undefined;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [length, intervalMs]);

  return index;
};
