// Performance optimization configurations (ported from the original app)

import { useEffect, useMemo, useState } from "react";

// 1. Memoization helper for expensive calculations
export const useMemoizedCalculation = <T>(calculation: (() => T) | T): T =>
  useMemo(
    () =>
      typeof calculation === "function"
        ? (calculation as () => T)()
        : calculation,
    [calculation],
  );

// 2. Debounce hook for search/filter operations
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// 3. Virtual scrolling configuration for large lists
export const virtualScrollConfig = {
  itemHeight: 50,
  bufferSize: 5,
  overscan: 3,
};

// 4. Performance monitoring utilities
export const performanceMonitor = {
  mark: (name: string) => performance.mark(name),
  measure: (name: string, startMark?: string) => {
    performance.measure(name, startMark);
    const measure = performance.getEntriesByName(name)[0];
    console.log(`${name}: ${measure.duration}ms`);
  },
};

// 5. Optimized re-render prevention
export const areEqual = (prevProps: unknown, nextProps: unknown): boolean =>
  JSON.stringify(prevProps) === JSON.stringify(nextProps);
