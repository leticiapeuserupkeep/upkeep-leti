import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Text } from '../index';

describe('Text', () => {
  it('renders children as a span with bodyMd styles by default', () => {
    render(<Text>Hello world</Text>);
    const el = screen.getByText('Hello world');
    expect(el.tagName).toBe('SPAN');
    expect(el).toHaveStyle({
      'font-size': 'var(--text-font-size-md)',
      'line-height': 'var(--text-line-height-md)',
      'font-weight': 'var(--font-weight-regular)',
      color: 'var(--color-text-default)',
    });
  });

  it.each([
    ['heading1', 'H1'],
    ['heading2', 'H2'],
    ['heading3', 'H3'],
  ] as const)('renders %s as <%s> by default', (variant, expectedTag) => {
    render(<Text variant={variant}>Title</Text>);
    expect(screen.getByText('Title').tagName).toBe(expectedTag);
  });

  it('uses the "as" prop over the variant default element', () => {
    render(
      <Text variant="bodyMd" as="p">
        Paragraph
      </Text>,
    );
    expect(screen.getByText('Paragraph').tagName).toBe('P');
  });

  it('maps a variant to its design-system CSS tokens', () => {
    render(<Text variant="title2xl">Title text</Text>);
    expect(screen.getByText('Title text')).toHaveStyle({
      'font-size': 'var(--text-font-size-2xl)',
      'line-height': 'var(--text-line-height-2xl)',
      'font-weight': 'var(--font-weight-bold)',
    });
  });

  it('still accepts the old numbered names as aliases', () => {
    render(<Text variant="title1">Old name</Text>);
    expect(screen.getByText('Old name')).toHaveStyle({
      'font-size': 'var(--text-font-size-2xl)',
      'line-height': 'var(--text-line-height-2xl)',
    });
  });

  it('maps the color prop to its token', () => {
    render(<Text color="accent">Accent</Text>);
    expect(screen.getByText('Accent')).toHaveStyle(
      'color: var(--color-text-accent)',
    );
  });

  it('merges custom style with variant styles', () => {
    render(
      <Text variant="bodyMd" style={{ letterSpacing: '0.05em' }}>
        Styled
      </Text>,
    );
    const el = screen.getByText('Styled');
    expect(el).toHaveStyle({
      'font-size': 'var(--text-font-size-md)',
      'letter-spacing': '0.05em',
    });
  });

  it('forwards className to the rendered element', () => {
    render(<Text className="custom">Classed</Text>);
    expect(screen.getByText('Classed')).toHaveClass('custom');
  });

  it('forwards a ref to the rendered element', () => {
    const ref = createRef<HTMLElement>();
    render(<Text ref={ref}>Ref target</Text>);
    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.textContent).toBe('Ref target');
  });
});
