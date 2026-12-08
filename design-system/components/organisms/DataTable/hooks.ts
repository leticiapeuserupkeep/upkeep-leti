import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import {
  ACTIONS_COLUMN_WIDTH,
  DEFAULT_COLUMN_WIDTH,
  MAX_COLUMN_WIDTH,
  MIN_COLUMN_WIDTH,
  RESIZE_KEY_STEP,
} from './constants';
import type { DataTableColumn, SortState } from './types';

/** Controlled when `value` is given, otherwise local state. */
export function useControllable<V>(
  value: V | undefined,
  defaultValue: V,
  onChange?: (v: V) => void,
) {
  const [inner, setInner] = useState<V>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as V) : inner;
  const set = useCallback(
    (next: V) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

export const columnWidth = <T>(c: DataTableColumn<T>) =>
  c.width ?? (c.pin === 'right' ? ACTIONS_COLUMN_WIDTH : DEFAULT_COLUMN_WIDTH);

const clamp = <T>(c: DataTableColumn<T>, w: number) =>
  Math.round(
    Math.min(
      c.maxWidth ?? MAX_COLUMN_WIDTH,
      Math.max(c.minWidth ?? MIN_COLUMN_WIDTH, w),
    ),
  );

/** Widths by column id, resized by dragging (pointer) or with the arrow keys. */
export function useColumnResize<T>(
  columns: DataTableColumn<T>[],
  value: Record<string, number> | undefined,
  onChange?: (widths: Record<string, number>) => void,
) {
  // Only the first render seeds the widths; later edits come from the user.
  const [initial] = useState(() =>
    Object.fromEntries(columns.map((c) => [c.id, columnWidth(c)])),
  );
  const [stored, setStored] = useControllable(value, initial, onChange);
  const widths = useMemo(
    () =>
      Object.fromEntries(
        columns.map((c) => [c.id, stored[c.id] ?? columnWidth(c)]),
      ),
    [columns, stored],
  );
  const [resizingId, setResizingId] = useState<string | null>(null);
  const drag = useRef<{
    id: string;
    startX: number;
    startWidth: number;
  } | null>(null);

  const onPointerDown =
    (column: DataTableColumn<T>) => (e: PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      drag.current = {
        id: column.id,
        startX: e.clientX,
        startWidth: widths[column.id],
      };
      setResizingId(column.id);
    };
  const onPointerMove =
    (column: DataTableColumn<T>) => (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || d.id !== column.id) return;
      setStored({
        ...widths,
        [column.id]: clamp(column, d.startWidth + e.clientX - d.startX),
      });
    };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    drag.current = null;
    setResizingId(null);
  };
  const onKeyDown =
    (column: DataTableColumn<T>) => (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? RESIZE_KEY_STEP : -RESIZE_KEY_STEP;
      setStored({
        ...widths,
        [column.id]: clamp(column, widths[column.id] + delta),
      });
    };

  return {
    widths,
    resizingId,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onKeyDown,
  };
}

/** asc → desc → off. */
export const nextSort = (
  current: SortState | null | undefined,
  columnId: string,
): SortState | null => {
  if (!current || current.columnId !== columnId)
    return { columnId, direction: 'asc' };
  if (current.direction === 'asc') return { columnId, direction: 'desc' };
  return null;
};

const compareValues = (a: unknown, b: unknown) => {
  if (a == null && b == null) return 0;
  if (a == null) return 1; // empty values go last
  if (b == null) return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

export function sortRows<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  sort: SortState | null | undefined,
) {
  if (!sort) return rows;
  const col = columns.find((c) => c.id === sort.columnId);
  if (!col) return rows;
  const cmp =
    col.sortFn ??
    (col.accessor
      ? (a: T, b: T) => compareValues(col.accessor!(a), col.accessor!(b))
      : null);
  if (!cmp) return rows;
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => sign * cmp(a, b));
}

/** A motion duration token in ms (0 under reduced motion, and in tests). */
export const motionMs = (token = '--motion-duration-fast') => {
  if (typeof window === 'undefined') return 0;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim();
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return v.endsWith('ms') ? n : n * 1000;
};

/**
 * Keeps something mounted while it fades out: `mounted` stays true for the
 * leave duration after `show` turns false, with `leaving` true meanwhile.
 */
export function useDelayedUnmount(show: boolean, token?: string) {
  const [mounted, setMounted] = useState(show);
  useLayoutEffect(() => {
    if (show) {
      setMounted(true);
      return undefined;
    }
    const ms = motionMs(token);
    if (ms === 0) {
      setMounted(false);
      return undefined;
    }
    const t = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(t);
  }, [show, token]);
  return { mounted: show || mounted, leaving: !show && mounted };
}

/**
 * The list with rows that just left kept in place (marked `leaving`) for the
 * leave duration, so filters, collapsed groups and removed rows fade out
 * instead of vanishing.
 */
export function useLeavingItems<T>(items: T[], getKey: (item: T) => string) {
  const prev = useRef<T[]>(items);
  const [leaving, setLeaving] = useState<{ item: T; index: number }[]>([]);
  const timer = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    const keys = new Set(items.map(getKey));
    const ms = motionMs('--motion-duration-base');
    const removed = prev.current
      .map((item, index) => ({ item, index }))
      .filter((r) => !keys.has(getKey(r.item)));
    prev.current = items;
    setLeaving((cur) => {
      const still = cur.filter((r) => !keys.has(getKey(r.item)));
      const next =
        ms > 0 && removed.length > 0 ? [...still, ...removed] : still;
      // Same content: keep the old array so nothing re-renders.
      return next.length === cur.length && removed.length === 0 ? cur : next;
    });
    if (ms > 0 && removed.length > 0) {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setLeaving([]), ms);
    }
  }, [items]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useMemo(() => {
    const out = items.map((item) => ({ item, leaving: false }));
    [...leaving]
      .sort((a, b) => a.index - b.index)
      .forEach((l) => {
        out.splice(Math.min(l.index, out.length), 0, {
          item: l.item,
          leaving: true,
        });
      });
    return out;
  }, [items, leaving]);
}
