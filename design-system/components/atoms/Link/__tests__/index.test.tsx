import React from 'react';
import { render, screen } from '@testing-library/react';
import { Link } from '../index';

describe('Link', () => {
  it('is an anchor with its href', () => {
    render(<Link href="/assets">Assets</Link>);
    expect(screen.getByRole('link', { name: 'Assets' })).toHaveAttribute(
      'href',
      '/assets',
    );
  });

  it('opens an external link in a new tab, safely', () => {
    render(
      <Link href="https://example.com" external data-testid="l">
        Docs
      </Link>,
    );
    const l = screen.getByTestId('l');
    expect(l).toHaveAttribute('target', '_blank');
    expect(l).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByTestId('IconSquareArrowTopRight')).toBeInTheDocument();
  });

  it('has no icon when it is not external', () => {
    render(<Link href="/a">Plain</Link>);
    expect(screen.queryByTestId('IconSquareArrowTopRight')).toBeNull();
  });

  it('renders the child element with asChild', () => {
    render(
      <Link asChild>
        <button type="button">Router</button>
      </Link>,
    );
    expect(screen.getByRole('button', { name: 'Router' })).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('leaves the tab order when disabled', () => {
    render(
      <Link href="/a" aria-disabled="true">
        Off
      </Link>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('tabindex', '-1');
  });

  it('forwards the ref', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <Link href="/a" ref={ref}>
        Ref
      </Link>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });
});
