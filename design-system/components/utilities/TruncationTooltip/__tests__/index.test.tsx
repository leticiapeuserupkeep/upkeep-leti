import React, { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import { TruncationTooltip } from '..';

const FULL = 'A very long site name that does not fit';

const setTruncated = (truncated: boolean) => {
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
    configurable: true,
    get() {
      return truncated ? 500 : 100;
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get() {
      return 100;
    },
  });
};

const Row = ({ onClick }: { onClick?: () => void }) => {
  const textRef = useRef<HTMLSpanElement>(null);
  return (
    <TruncationTooltip content={FULL} textRef={textRef} data-testid="tip">
      <button type="button" data-testid="row" onClick={onClick}>
        <span ref={textRef}>{FULL}</span>
      </button>
    </TruncationTooltip>
  );
};

const renderRow = (onClick?: () => void) =>
  render(
    <Theme>
      <Row onClick={onClick} />
    </Theme>,
  );

const focusRow = () =>
  act(() => {
    fireEvent.focus(screen.getByTestId('row'));
  });

beforeAll(() => {
  if (!global.ResizeObserver) {
    global.ResizeObserver = class {
      observe() {}

      unobserve() {}

      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
});

describe('TruncationTooltip', () => {
  it('shows the full text when the text is cut off', () => {
    setTruncated(true);
    renderRow();
    focusRow();
    expect(screen.getByTestId('tip')).toHaveTextContent(FULL);
  });

  it('stays closed when the text fits', () => {
    setTruncated(false);
    renderRow();
    focusRow();
    expect(screen.queryByTestId('tip')).toBeNull();
  });

  it('keeps the trigger clickable', () => {
    setTruncated(true);
    const onClick = jest.fn();
    renderRow(onClick);
    focusRow();
    fireEvent.click(screen.getByTestId('row'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('lets clicks pass through the tooltip', () => {
    setTruncated(true);
    renderRow();
    focusRow();
    expect(screen.getByTestId('tip')).toHaveStyle({ pointerEvents: 'none' });
  });
});
