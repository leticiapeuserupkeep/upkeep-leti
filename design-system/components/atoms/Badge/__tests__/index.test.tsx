import React, { createRef } from 'react';
import {
  act,
  fireEvent,
  render as rtlRender,
  screen,
} from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import 'jest-styled-components';

// DS components render inside the app's Radix Theme (tooltips need its provider).
const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });
import { Badge, BadgeDot } from '../index';
import {
  BADGE_INTENTS,
  BADGE_SIZES,
  BADGE_STYLES,
  COLOR_STYLES,
} from '../constants';

describe('Badge', () => {
  it('renders its label', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('forwards the ref to the span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref}>Ref</Badge>);
    expect(ref.current?.tagName).toBe('SPAN');
  });

  it('forwards native props such as data-testid', () => {
    render(<Badge data-testid="wo-status-badge">Open</Badge>);
    expect(screen.getByTestId('wo-status-badge')).toHaveTextContent('Open');
  });

  it('hides the leading icon from screen readers', () => {
    render(<Badge leadingIcon={<svg data-testid="icon" />}>With icon</Badge>);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it.each(
    BADGE_STYLES.flatMap((s) => BADGE_INTENTS.map((i) => [s, i] as const)),
  )('applies the %s / %s colors from tokens', (variant, intent) => {
    render(
      <Badge variant={variant} intent={intent} data-testid="b">
        x
      </Badge>,
    );
    const el = screen.getByTestId('b');
    const expected = COLOR_STYLES[variant][intent];
    expect(el).toHaveStyleRule('color', expected.text);
    expect(el).toHaveStyleRule('background-color', expected.bg);
    expect(el).toHaveStyleRule('border-color', expected.border);
  });

  it.each(BADGE_SIZES)('renders size="%s"', (size) => {
    render(<Badge size={size}>{size}</Badge>);
    expect(screen.getByText(size)).toBeInTheDocument();
  });

  it('never uses a hex color', () => {
    const all = JSON.stringify(COLOR_STYLES);
    expect(all).not.toMatch(/#[0-9a-f]{3,8}/i);
  });
});

describe('Badge truncation rule', () => {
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

  beforeAll(() => {
    if (!global.ResizeObserver) {
      global.ResizeObserver = class {
        observe() {}

        unobserve() {}

        disconnect() {}
      } as unknown as typeof ResizeObserver;
    }
  });

  it('shows the full text in a tooltip when the label is cut off', () => {
    setTruncated(true);
    render(<Badge data-testid="b">Mechanical room, building 4</Badge>);
    act(() => {
      fireEvent.focus(screen.getByTestId('b'));
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'Mechanical room, building 4',
    );
  });

  it('shows no tooltip when the label fits', () => {
    setTruncated(false);
    render(<Badge data-testid="b">Open</Badge>);
    act(() => {
      fireEvent.focus(screen.getByTestId('b'));
    });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('BadgeDot', () => {
  it('is announced when it has a label', () => {
    render(<BadgeDot intent="danger" label="Unread" />);
    expect(screen.getByRole('img', { name: 'Unread' })).toBeInTheDocument();
  });

  it('is hidden from screen readers without a label', () => {
    render(<BadgeDot data-testid="dot" />);
    expect(screen.getByTestId('dot')).toHaveAttribute('aria-hidden', 'true');
  });
});
