import React, { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import 'jest-styled-components';
import { IconStar } from 'design-system/icons/outlined';
import { Button, IconButton } from '../index';
import type { ButtonVariant, ButtonSize } from '../types';
import { SIZE_CONFIG, resolveVariant, getVariantStyle } from '../constants';

const TestIcon = () => <IconStar data-testid="test-icon" />;

describe('Button', () => {
  it('renders an optional badge after the label', () => {
    render(<Button badge="3">Inbox</Button>);
    expect(screen.getByTestId('button-badge')).toHaveTextContent('3');
  });

  it('accepts a badge tone', () => {
    render(
      <Button badge="3" badgeTone="dark">
        Inbox
      </Button>,
    );
    expect(screen.getByTestId('button-badge')).toBeInTheDocument();
  });

  it('renders no badge by default', () => {
    render(<Button>Inbox</Button>);
    expect(screen.queryByTestId('button-badge')).not.toBeInTheDocument();
  });

  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole('button', { name: 'Click me' });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('type', 'button');
  });

  it.each<ButtonVariant>(['solid', 'soft', 'outline', 'ghost'])(
    'renders with variant="%s"',
    (variant) => {
      render(<Button variant={variant}>{variant}</Button>);
      expect(screen.getByRole('button', { name: variant })).toBeInTheDocument();
    },
  );

  it.each<ButtonSize>(['xs', 'sm', 'md', 'lg', 'xl'])(
    'renders with size="%s"',
    (size) => {
      render(<Button size={size}>{size}</Button>);
      expect(screen.getByRole('button', { name: size })).toBeInTheDocument();
    },
  );

  it('applies disabled attribute and prevents click', () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Disabled' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('calls onClick when not disabled', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Active</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Active' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders a leading icon', () => {
    render(<Button leadingIcon={<TestIcon />}>With icon</Button>);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'With icon' }),
    ).toBeInTheDocument();
  });

  it('renders a trailing icon', () => {
    render(<Button trailingIcon={<TestIcon />}>With trailing</Button>);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders both leading and trailing icons', () => {
    render(
      <Button
        leadingIcon={<span data-testid="lead">L</span>}
        trailingIcon={<span data-testid="trail">T</span>}
      >
        Both
      </Button>,
    );
    expect(screen.getByTestId('lead')).toBeInTheDocument();
    expect(screen.getByTestId('trail')).toBeInTheDocument();
  });

  it('renders leading icon before text and trailing icon after', () => {
    render(
      <Button
        leadingIcon={<span data-testid="lead">L</span>}
        trailingIcon={<span data-testid="trail">T</span>}
      >
        Label
      </Button>,
    );
    const btn = screen.getByRole('button');
    const texts = Array.from(btn.childNodes).map((n) => n.textContent);
    expect(texts).toEqual(['L', 'Label', 'T']);
  });

  it('forwards a ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref target</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.textContent).toContain('Ref target');
  });

  it('spreads native HTML attributes', () => {
    render(<Button data-testid="custom-btn">Custom</Button>);
    expect(screen.getByTestId('custom-btn')).toBeInTheDocument();
  });

  it('has displayName set', () => {
    expect(Button.displayName).toBe('Button');
  });
});

describe('IconButton', () => {
  it('renders with default props and aria-label', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Star action" />);
    const btn = screen.getByRole('button', { name: 'Star action' });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('type', 'button');
  });

  it('renders the icon element', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Star" />);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it.each<ButtonVariant>(['solid', 'soft', 'outline', 'ghost'])(
    'renders with variant="%s"',
    (variant) => {
      render(
        <IconButton
          variant={variant}
          icon={<TestIcon />}
          aria-label={`${variant} icon`}
        />,
      );
      expect(
        screen.getByRole('button', { name: `${variant} icon` }),
      ).toBeInTheDocument();
    },
  );

  it.each<ButtonSize>(['xs', 'sm', 'md', 'lg', 'xl'])(
    'renders with size="%s"',
    (size) => {
      render(
        <IconButton
          size={size}
          icon={<TestIcon />}
          aria-label={`${size} icon`}
        />,
      );
      expect(
        screen.getByRole('button', { name: `${size} icon` }),
      ).toBeInTheDocument();
    },
  );

  it('applies disabled attribute and prevents click', () => {
    const onClick = jest.fn();
    render(
      <IconButton
        icon={<TestIcon />}
        aria-label="Disabled icon"
        disabled
        onClick={onClick}
      />,
    );
    const btn = screen.getByRole('button', { name: 'Disabled icon' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('calls onClick when clicked', () => {
    const onClick = jest.fn();
    render(
      <IconButton
        icon={<TestIcon />}
        aria-label="Clickable icon"
        onClick={onClick}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Clickable icon' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards a ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} icon={<TestIcon />} aria-label="Ref icon" />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('has displayName set', () => {
    expect(IconButton.displayName).toBe('IconButton');
  });
});

describe('Button size scale', () => {
  it('uses the shared control heights', () => {
    expect(SIZE_CONFIG.xs.height).toBe('var(--control-height-xs)');
    expect(SIZE_CONFIG.md.height).toBe('var(--control-height-md)');
    expect(SIZE_CONFIG.xl.height).toBe('var(--control-height-xl)');
  });

  it('keeps an 8px icon gap from sm up, as in Figma', () => {
    for (const size of ['sm', 'md', 'lg', 'xl'] as const) {
      expect(SIZE_CONFIG[size].gap).toBe('var(--space-xs)');
    }
  });
});

describe('Button loading', () => {
  it('is busy, keeps its colors and ignores clicks while loading', () => {
    const onClick = jest.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Saving' });
    expect(btn).not.toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('is not busy by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute(
      'aria-busy',
    );
  });
});

describe('Button style × intent', () => {
  it.each([
    ['solid', ['solid', 'base']],
    ['soft', ['soft', 'neutral']],
    ['outline', ['outline', 'neutral']],
    ['ghost', ['ghost', 'base']],
  ] as const)('maps "%s" to %j', (name, expected) => {
    expect(resolveVariant(name)).toEqual(expected);
  });

  it('lets an explicit intent override the default', () => {
    expect(resolveVariant('soft', 'danger')).toEqual(['soft', 'danger']);
  });

  it('renders the danger outline with red border and text', () => {
    render(
      <Button variant="outline" intent="danger" data-testid="b">
        Delete
      </Button>,
    );
    const expected = getVariantStyle('outline', 'danger');
    expect(screen.getByTestId('b')).toHaveStyleRule('color', expected.text);
    expect(expected.border).toBe('var(--color-border-error-rest)');
  });

  it('renders soft as gray, not bordered', () => {
    const style = getVariantStyle(...resolveVariant('soft'));
    expect(style.bg).toBe('var(--color-surface-neutral-soft-rest)');
    expect(style.border).toBe('transparent');
  });
});
