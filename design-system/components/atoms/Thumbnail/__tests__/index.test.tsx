import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Thumbnail, ThumbnailStack } from '../index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const items = ['a', 'b', 'c', 'd'].map((id) => ({
  id,
  src: `/${id}.png`,
  alt: id,
}));

describe('Thumbnail', () => {
  it('shows the image', () => {
    const { container } = render(<Thumbnail src="/a.png" alt="Pump" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/a.png');
    expect(screen.getByRole('img', { name: 'Pump' })).toBeInTheDocument();
  });

  it('shows a gray icon (16px) with no source', () => {
    render(<Thumbnail data-testid="t" />);
    const icon = screen.getByTestId('thumbnail-empty-icon');
    expect(icon).toHaveAttribute('width', '16px');
    expect(icon).toHaveAttribute('height', '16px');
    expect(screen.getByTestId('t')).toHaveAttribute('data-empty', 'true');
  });

  it('falls back to the icon when the image fails', () => {
    const { container } = render(<Thumbnail src="/nope.png" />);
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByTestId('thumbnail-empty-icon')).toBeInTheDocument();
  });
});

describe('ThumbnailStack', () => {
  it('shows 2 thumbnails and a +N with the rest', () => {
    const { container } = render(
      <ThumbnailStack items={items} data-testid="s" />,
    );
    expect(container.querySelectorAll('img')).toHaveLength(2);
    const more = screen.getByTestId('s-more');
    expect(more).toHaveTextContent('+2');
    expect(more).toHaveAttribute('aria-label', '2 more images');
  });

  it('has no +N when everything fits', () => {
    render(<ThumbnailStack items={items.slice(0, 2)} data-testid="s" />);
    expect(screen.queryByTestId('s-more')).not.toBeInTheDocument();
  });

  it('shows one empty thumbnail with no images', () => {
    render(<ThumbnailStack items={[{ id: 'x' }]} data-testid="s" />);
    expect(screen.getByTestId('s')).toHaveAttribute('data-empty', 'true');
    expect(
      within(screen.getByTestId('s')).getByTestId('thumbnail-empty-icon'),
    ).toBeInTheDocument();
  });

  it('opens a slider from +N with one hidden image and arrows', async () => {
    render(<ThumbnailStack items={items} data-testid="s" />);
    fireEvent.pointerEnter(screen.getByTestId('s-more'));
    fireEvent.mouseEnter(screen.getByTestId('s-more'));
    screen.getByTestId('s-more').focus();
    const image = await screen.findByTestId('thumbnail-slider-image');
    expect(image).toHaveAttribute('src', '/c.png');
    fireEvent.click(screen.getByTestId('thumbnail-slider-next'));
    expect(screen.getByTestId('thumbnail-slider-image')).toHaveAttribute(
      'src',
      '/d.png',
    );
    fireEvent.click(screen.getByTestId('thumbnail-slider-next'));
    expect(screen.getByTestId('thumbnail-slider-image')).toHaveAttribute(
      'src',
      '/c.png',
    );
    fireEvent.click(screen.getByTestId('thumbnail-slider-prev'));
    expect(screen.getByTestId('thumbnail-slider-image')).toHaveAttribute(
      'src',
      '/d.png',
    );
  });
});
