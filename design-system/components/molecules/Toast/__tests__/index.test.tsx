import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useToasts } from '@upkeepapp/upkeep-components';

// The real hook keeps toasts in a shared store; under jest the package's UMD
// build does not expose it, so stand in a small store with the same API.
jest.mock('@upkeepapp/upkeep-components', () => {
  const ReactLib = jest.requireActual('react');
  let toasts: Array<Record<string, unknown>> = [];
  const listeners = new Set<() => void>();
  const set = (next: typeof toasts) => {
    toasts = next;
    listeners.forEach((l) => l());
  };
  return {
    useToasts: () => {
      const list = ReactLib.useSyncExternalStore(
        (l: () => void) => {
          listeners.add(l);
          return () => listeners.delete(l);
        },
        () => toasts,
      );
      const removeToast = (id: string) =>
        set(toasts.filter((t) => t.id !== id));
      return {
        toasts: list,
        removeToast,
        addToast: (t: Record<string, unknown>) => {
          const id = String(Math.random());
          set([...toasts, { ...t, id, onDismiss: () => removeToast(id) }]);
          setTimeout(() => removeToast(id), (t.dismissDelay as number) || 3000);
        },
      };
    },
  };
});
import { Toast, ToastViewport } from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('Toast', () => {
  it('is a status with its message, and an alert for errors', () => {
    const { rerender } = render(
      <Toast variant="success" header="Work order saved" subtitle="WO-1043" />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Work order saved');
    expect(screen.getByRole('status')).toHaveTextContent('WO-1043');
    rerender(<Toast variant="error" header="Couldn’t save" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t save');
  });

  it('runs its action and dismisses', () => {
    const onClick = jest.fn();
    const onDismiss = jest.fn();
    render(
      <Toast
        header="Checklist deleted"
        action={{ label: 'Undo', onClick }}
        onDismiss={onDismiss}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onClick).toHaveBeenCalled();
    expect(onDismiss).toHaveBeenCalled();
  });

  it('shows toasts added with the shared useToasts hook', () => {
    jest.useFakeTimers();
    const Add = () => {
      const { addToast } = useToasts();
      return (
        <button
          type="button"
          onClick={() => addToast({ variant: 'success', header: 'Saved' })}
        >
          add
        </button>
      );
    };
    render(
      <>
        <Add />
        <ToastViewport />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'add' }));
    expect(
      screen.getByRole('region', { name: 'Notifications' }),
    ).toHaveTextContent('Saved');
    // Store drops it after 3s; the viewport keeps it for the exit motion.
    act(() => {
      jest.advanceTimersByTime(3100);
    });
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(
      screen.getByRole('region', { name: 'Notifications' }),
    ).not.toHaveTextContent('Saved');
    jest.useRealTimers();
  });
});
