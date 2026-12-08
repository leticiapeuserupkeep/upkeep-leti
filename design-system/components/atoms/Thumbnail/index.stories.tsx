import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Thumbnail, ThumbnailStack } from './index';
import type { ThumbnailSize } from './index';

// Example photos (seeded: always the same picture). Without network they fall
// back to the empty thumbnail.
const photo = (n: number) =>
  `https://picsum.photos/seed/upkeep-thumb-${n}/240/240`;
const ITEMS = [
  { id: '1', src: photo(1), alt: 'Front view' },
  { id: '2', src: photo(2), alt: 'Side view' },
  { id: '3', src: photo(3), alt: 'Nameplate' },
  { id: '4', src: photo(4), alt: 'Panel' },
  { id: '5', src: photo(5), alt: 'Rear' },
  { id: '6', src: photo(6), alt: 'Detail' },
];
const SIZES: ThumbnailSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 24,
  flexWrap: 'wrap',
} as const;
const cap = { fontSize: 12, color: 'var(--color-text-subtle)' } as const;

const meta: Meta<typeof Thumbnail> = {
  title: 'Components/Atoms/Thumbnail',
  component: Thumbnail,
  parameters: {
    docs: {
      description: {
        component: [
          'A square image for lists and tables (assets, parts, locations).',
          '',
          '- Same sizes as Avatar: 24 (`xs`), 28 (`sm`, tables), 32 (`md` ✦), 40 (`lg`) and 48px (`xl`). Always square.',
          '- **Empty** (no image, or it fails): neutral background and a gray image icon, 16px at most.',
          '- **ThumbnailStack:** 2 thumbnails, then "+N". Hovering one shows it larger; the "+N" tooltip shows the rest larger. Enlarged images are 180px wide at most.',
          '- Not interactive: wrap it in a button or link if it opens something.',
        ].join('\n'),
      },
    },
  },
  args: { src: ITEMS[0].src, alt: 'Front view', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: SIZES } },
};
export default meta;
type Story = StoryObj<typeof Thumbnail>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {SIZES.map((s) => (
        <div
          key={s}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Thumbnail src={ITEMS[0].src} alt="Front view" size={s} />
          <span style={cap}>{s}</span>
        </div>
      ))}
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div style={row}>
      {SIZES.map((s) => (
        <div
          key={s}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Thumbnail size={s} />
          <span style={cap}>{s}</span>
        </div>
      ))}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Thumbnail src="/this-image-fails.png" size="lg" />
        <span style={cap}>fails</span>
      </div>
    </div>
  ),
};

export const Stack: Story = {
  name: 'Stack (2 + N, hover for larger)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {[0, 1, 2, 3, 6].map((n) => (
        <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ ...cap, width: 70 }}>
            {n} image{n === 1 ? '' : 's'}
          </span>
          <ThumbnailStack items={ITEMS.slice(0, n)} size="lg" />
        </div>
      ))}
      <div style={row}>
        {SIZES.map((s) => (
          <ThumbnailStack key={s} items={ITEMS} size={s} />
        ))}
      </div>
    </div>
  ),
};
