import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Tooltip, TooltipGroup } from '../index';
import { IconButton } from '../../Button';

// The arrow measures itself; jsdom has no ResizeObserver.
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('Tooltip', () => {
  it('shows its content when open', () => {
    render(
      <Tooltip content="Delete" defaultOpen>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    expect(screen.getAllByRole('tooltip')[0]).toHaveTextContent('Delete');
  });

  it('opens on keyboard focus', async () => {
    render(
      <Tooltip content="Delete" delay={0}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    fireEvent.focus(screen.getByRole('button'));
    await waitFor(() =>
      expect(screen.getAllByRole('tooltip')[0]).toHaveTextContent('Delete'),
    );
  });

  it('renders only the trigger when disabled or empty', () => {
    const { rerender } = render(
      <Tooltip content="Delete" disabled defaultOpen>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    rerender(
      <Tooltip content="" defaultOpen>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('IconButton uses its aria-label as the tooltip, unless turned off', async () => {
    const { rerender } = render(
      <IconButton aria-label="Delete" icon={<span />} />,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() =>
      expect(screen.getAllByRole('tooltip')[0]).toHaveTextContent('Delete'),
    );
    rerender(<IconButton aria-label="Close" icon={<span />} tooltip={false} />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('cuts a long text after maxLines', () => {
    render(
      <Tooltip content="A very long text" maxLines={3} defaultOpen>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const text = screen
      .getAllByText('A very long text')
      .find((el) => getComputedStyle(el).overflow === 'hidden') as HTMLElement;
    expect(text).toBeDefined();
    // jsdom does not compute -webkit-line-clamp: read the generated CSS.
    const css = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .map((rule) => rule.cssText)
      .join('');
    expect(css).toContain('-webkit-line-clamp: 3');
  });

  it('closes when a container of the trigger scrolls', async () => {
    render(
      <div data-testid="scroller">
        <Tooltip content="Delete" defaultOpen>
          <button type="button">Trigger</button>
        </Tooltip>
      </div>,
    );
    expect(screen.getAllByRole('tooltip')[0]).toBeInTheDocument();
    fireEvent.scroll(screen.getByTestId('scroller'));
    await waitFor(() =>
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument(),
    );
  });

  it('works inside a TooltipGroup shared by many triggers', () => {
    render(
      <TooltipGroup>
        <Tooltip content="First" defaultOpen>
          <button type="button">One</button>
        </Tooltip>
        <Tooltip content="Second" defaultOpen>
          <button type="button">Two</button>
        </Tooltip>
      </TooltipGroup>,
    );
    expect(screen.getAllByText('First').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Second').length).toBeGreaterThan(0);
  });
});
