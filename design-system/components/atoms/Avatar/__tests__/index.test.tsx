import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import {
  AVATAR_COLORS,
  Avatar,
  AvatarStack,
  getAvatarColor,
  getInitial,
} from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('getInitial', () => {
  it('takes one uppercase letter: the first of the first name', () => {
    expect(getInitial('Ana Torres')).toBe('A');
    expect(getInitial('  ñandú perez')).toBe('Ñ');
    expect(getInitial('Ana')).toBe('A');
    expect(getInitial('  ')).toBe('');
    expect(getInitial(undefined)).toBe('');
    expect(getInitial('---')).toBe('');
  });
});

describe('getAvatarColor', () => {
  it('is stable for the same id and always 1–10', () => {
    expect(getAvatarColor('user-42')).toBe(getAvatarColor('user-42'));
    expect(getAvatarColor(42)).toBe(getAvatarColor('42'));
    for (let i = 0; i < 200; i += 1) {
      const c = getAvatarColor(`u${i}`) as number;
      expect(c).toBeGreaterThanOrEqual(1);
      expect(c).toBeLessThanOrEqual(10);
    }
  });

  it('spreads ids over all 10 colors', () => {
    const seen = new Set(
      Array.from({ length: 300 }, (_, i) => getAvatarColor(`user-${i}`)),
    );
    expect(seen.size).toBe(10);
  });

  it('has no color without an id', () => {
    expect(getAvatarColor(undefined)).toBeNull();
    expect(getAvatarColor('')).toBeNull();
  });
});

describe('Avatar colors', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  it('has 10 colors, each at least 4.5:1 with white letters', () => {
    expect(AVATAR_COLORS).toHaveLength(10);
    AVATAR_COLORS.forEach(({ hex, contrast }) => {
      const ratio = 1.05 / (luminance(hex) + 0.05);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(Math.abs(ratio - contrast)).toBeLessThan(0.01);
    });
  });
});

describe('Avatar', () => {
  it('shows one initial and names itself', () => {
    render(<Avatar name="Ana Torres" userId="u1" />);
    const a = screen.getByRole('img', { name: 'Ana Torres' });
    expect(a).toHaveTextContent(/^A$/);
  });

  it('takes its color from the user id, or from the color prop', () => {
    const color = getAvatarColor('u1');
    const { rerender } = render(<Avatar name="Ana" userId="u1" />);
    expect(screen.getByRole('img')).toHaveAttribute(
      'data-color',
      String(color),
    );
    rerender(<Avatar name="Ana" userId="u1" color={4} />);
    expect(screen.getByRole('img')).toHaveAttribute('data-color', '4');
  });

  it('does not choose the color from the name', () => {
    const { rerender } = render(<Avatar name="Ana" userId="same" />);
    const first = screen.getByRole('img').getAttribute('data-color');
    rerender(<Avatar name="Zoe Other" userId="same" />);
    expect(screen.getByRole('img').getAttribute('data-color')).toBe(first);
  });

  it('is neutral (no data-color) without id and color', () => {
    render(<Avatar name="Ana" />);
    expect(screen.getByRole('img')).not.toHaveAttribute('data-color');
  });

  it('shows a user icon when there is no valid name or photo', () => {
    render(<Avatar userId="u1" />);
    const a = screen.getByRole('img', { name: 'Unknown user' });
    expect(within(a).getByTestId('avatar-fallback-icon')).toBeInTheDocument();
  });

  it('is hidden from screen readers when decorative', () => {
    const { container } = render(<Avatar name="Ana" decorative />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the photo, and falls back to the initial when it fails', () => {
    const { container } = render(
      <Avatar name="Ana Torres" userId="u1" src="/nope.png" />,
    );
    const img = container.querySelector('img') as HTMLImageElement;
    expect(img).toHaveAttribute('src', '/nope.png');
    fireEvent.error(img);
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ana Torres' })).toHaveTextContent(
      'A',
    );
  });
});

describe('AvatarStack', () => {
  const people = [
    'Ana Torres',
    'Bruno Díaz',
    'Carla Ruiz',
    'Diego Paz',
    'Elena Sosa',
  ].map((n) => ({ id: n, name: n }));

  it('shows three overlapped avatars and a +N with the rest', () => {
    render(<AvatarStack items={people} data-testid="s" />);
    const group = screen.getByTestId('s');
    expect(within(group).getByText('A')).toBeInTheDocument();
    expect(within(group).getByText('C')).toBeInTheDocument();
    expect(within(group).queryByText('D')).not.toBeInTheDocument();
    expect(screen.getByTestId('s-more')).toHaveTextContent('+2');
    expect(screen.getByTestId('s-more')).toHaveAttribute(
      'aria-label',
      '2 more: Diego Paz, Elena Sosa',
    );
  });

  it('has no +N when everyone fits', () => {
    render(<AvatarStack items={people.slice(0, 3)} data-testid="s" />);
    expect(screen.queryByTestId('s-more')).not.toBeInTheDocument();
  });

  it('shows one person as a single avatar, with no ring, and the name in a tooltip', async () => {
    render(<AvatarStack items={people.slice(0, 1)} data-testid="s" />);
    const a = screen.getByTestId('s');
    expect(a).toHaveTextContent('A');
    expect(a).not.toHaveTextContent('Ana Torres');
    expect(screen.getByRole('img', { name: 'Ana Torres' })).toBe(a);
    a.focus();
    expect(await screen.findAllByText('Ana Torres')).not.toHaveLength(0);
  });

  it('renders nothing with nobody', () => {
    const { container } = render(<AvatarStack items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
