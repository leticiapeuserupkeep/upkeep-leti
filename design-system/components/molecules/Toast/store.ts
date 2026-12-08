import { useSyncExternalStore } from 'react';
import type { ToastProps } from './types';

/**
 * Local toast store. In web-app, ToastViewport reads the store of
 * `useToasts()` from @upkeepapp/upkeep-components (a private package); this
 * prototype keeps the same `useToasts().addToast(...)` shape without it.
 */
export type NewToast = Omit<ToastProps, 'leaving' | 'onDismiss'> & {
  /** Milliseconds before it closes on its own. Loading toasts stay. @default 5000 */
  dismissDelay?: number;
};
type StoreToast = ToastProps & { id: string };

let toasts: StoreToast[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let seq = 0;

export function removeToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function addToast({ dismissDelay = 5000, ...toast }: NewToast) {
  const id = `toast-${++seq}`;
  toasts = [...toasts, { ...toast, id, onDismiss: () => removeToast(id) }];
  emit();
  if (toast.variant !== 'loading' && dismissDelay > 0) setTimeout(() => removeToast(id), dismissDelay);
  return id;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY: StoreToast[] = [];

export function useToasts() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => EMPTY);
  return { toasts: list, addToast, removeToast };
}
