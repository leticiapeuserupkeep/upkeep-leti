import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AVATAR_COLORS,
  AVATAR_SIZE,
  Avatar,
  AvatarStack,
  getAvatarColor,
} from './index';
import type { AvatarSize } from './index';

const SIZES: { size: AvatarSize; label: string; use: string }[] = [
  {
    size: 'xs',
    label: 'XS · 24',
    use: 'Compact lists, inline mentions, dense layouts',
  },
  { size: 'sm', label: 'SM · 28', use: 'Tables, dropdowns, user selectors' },
  {
    size: 'md',
    label: 'MD · 32 ✦',
    use: 'Default: assignments, standard lists',
  },
  { size: 'lg', label: 'LG · 40', use: 'Navigation, cards, user summaries' },
  { size: 'xl', label: 'XL · 48', use: 'Profile and detail views' },
];

const PEOPLE = [
  { id: 'u-1001', name: 'Ana Torres' },
  { id: 'u-1002', name: 'Bruno Díaz' },
  { id: 'u-1003', name: 'Carla Ruiz' },
  { id: 'u-1004', name: 'Diego Paz' },
  { id: 'u-1005', name: 'Elena Sosa' },
  { id: 'u-1006', name: 'Fabián Luna' },
];

// A small inline photo so the story needs no network.
const PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6a35b"/><stop offset="1" stop-color="#d4506e"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="32" r="14" fill="#fff" fill-opacity=".85"/><ellipse cx="40" cy="72" rx="26" ry="20" fill="#fff" fill-opacity=".85"/></svg>',
  );

const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  flexWrap: 'wrap',
} as const;
const caption = { fontSize: 12, color: 'var(--color-text-subtle)' } as const;
const h = { margin: '0 0 12px', fontSize: 14, fontWeight: 600 } as const;
const card = {
  border: '1px solid var(--color-border-neutral-rest)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--color-background-base)',
  padding: 16,
} as const;

const meta: Meta<typeof Avatar> = {
  title: 'Components/Atoms/Avatar',
  component: Avatar,
  parameters: {
    docs: {
      description: {
        component: [
          'Identifies a person: their photo, or a colored circle with the first letter of their first name. Colors are **categorical** (`--color-avatar-01…10`): they tell people apart and never mean status, priority, permission, action or alert.',
          '',
          '- **Color** comes from a stable `userId` (FNV-1a hash → 1–10), so a person has the same color on every screen, session, device and module. Never from the name, role or permissions. No `userId` and no `color`: neutral gray.',
          '- **Letter:** one uppercase initial, white, Regular (400), centered. Never two letters or heavier weights.',
          '- **Fallbacks:** photo → initial (photo missing or fails) → neutral user icon (no valid name).',
          '- **Not interactive.** Presence, status and click behavior belong to the parent (button, link, row). Inside one, the parent sets the pattern.',
          '- **Accessibility:** `name` is the accessible name. If the name is written next to the avatar, pass `decorative` so it is not read twice. All 10 colors are ≥ 4.5:1 with white (see Colors).',
          "- **Sizes** follow the control scale (24 / 32 / 40 / 48). **SM 28px is the one value off the scale** (and XL's 24px letter has no text token); both are literals, kept from the brief for review.",
          '- **AvatarStack:** up to 3 overlapped by 8px (first on top), then "+N" with a tooltip listing the rest. One person shows as a single avatar with the name on hover.',
        ].join('\n'),
      },
    },
  },
  args: { name: 'Ana Torres', userId: 'u-1001', size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    color: {
      control: 'select',
      options: [undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
    src: { control: 'text' },
    name: { control: 'text' },
    userId: { control: 'text' },
    decorative: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Avatar>;

/** Use the controls: size, name, user id, image and an explicit color. */
export const Playground: Story = {};

export const Colors: Story = {
  name: 'Colors (10 swatches)',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: 12,
      }}
    >
      {AVATAR_COLORS.map((c) => (
        <div
          key={c.token}
          style={{ ...card, display: 'flex', gap: 12, alignItems: 'center' }}
        >
          <Avatar name={c.name} color={c.color} size="lg" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <strong style={{ fontSize: 14 }}>{c.name}</strong>
            <code style={{ fontSize: 12 }}>{c.token}</code>
            <span style={caption}>
              {c.hex} · {c.contrast.toFixed(2)}:1 with white{' '}
              {c.contrast >= 4.5 ? '✓ AA' : '✗'}
            </span>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const ColorsSideBySide: Story = {
  render: () => (
    <div style={row}>
      {AVATAR_COLORS.map((c) => (
        <Avatar key={c.token} name={c.name} color={c.color} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  name: 'Sizes (side by side)',
  render: () => (
    <div style={{ ...row, alignItems: 'flex-end', gap: 24 }}>
      {SIZES.map((s) => (
        <div
          key={s.size}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Avatar name="Ana Torres" userId="u-1001" size={s.size} />
          <span style={caption}>{s.label}</span>
        </div>
      ))}
    </div>
  ),
};

export const Photo: Story = {
  name: 'Photo (replaces the initial)',
  render: () => (
    <div style={{ ...row, alignItems: 'flex-end', gap: 24 }}>
      {SIZES.map((s) => (
        <div
          key={s.size}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Avatar name="Ana Torres" userId="u-1001" src={PHOTO} size={s.size} />
          <span style={caption}>{s.label}</span>
        </div>
      ))}
    </div>
  ),
};

export const Matrix: Story = {
  name: 'Matrix (every color × size)',
  render: () => (
    <table style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th />
          {SIZES.map((s) => (
            <th
              key={s.size}
              style={{ ...caption, padding: '4px 12px', textAlign: 'center' }}
            >
              {s.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {AVATAR_COLORS.map((c) => (
          <tr key={c.token}>
            <th
              style={{
                ...caption,
                textAlign: 'left',
                padding: '4px 12px 4px 0',
              }}
            >
              {c.name}
            </th>
            {SIZES.map((s) => (
              <td
                key={s.size}
                style={{ padding: '4px 12px', textAlign: 'center' }}
              >
                <Avatar name={c.name} color={c.color} size={s.size} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Typography: Story = {
  render: () => (
    <table style={{ borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr style={{ textAlign: 'left' }}>
          {[
            'Size',
            'Diameter',
            'Letter',
            'Weight',
            'Token',
            'Suggested use',
          ].map((t) => (
            <th
              key={t}
              style={{
                padding: '6px 16px 6px 0',
                borderBottom: '1px solid var(--color-border-neutral-rest)',
              }}
            >
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SIZES.map((s) => (
          <tr key={s.size}>
            <td style={{ padding: '8px 16px 8px 0' }}>
              <Avatar name="Aa" userId="u-1001" size={s.size} />
            </td>
            <td style={{ padding: '8px 16px 8px 0' }}>
              {AVATAR_SIZE[s.size].box
                .replace('var(--size-', '--size-')
                .replace(')', '')}{' '}
              · {s.label.split('· ')[1].replace(' ✦', '')}px
            </td>
            <td style={{ padding: '8px 16px 8px 0' }}>
              {AVATAR_SIZE[s.size].fontSize
                .replace('var(', '')
                .replace(')', '')}
            </td>
            <td style={{ padding: '8px 16px 8px 0' }}>Regular (400)</td>
            <td style={{ padding: '8px 16px 8px 0' }}>
              white (--color-text-keep-white)
            </td>
            <td style={{ padding: '8px 16px 8px 0' }}>{s.use}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Fallbacks: Story = {
  name: 'Photo, initial and icon fallbacks',
  render: () => (
    <div style={row}>
      {[
        { l: 'Photo', p: { name: 'Ana Torres', userId: 'u-1001', src: PHOTO } },
        {
          l: 'Photo fails → initial',
          p: {
            name: 'Ana Torres',
            userId: 'u-1001',
            src: '/this-photo-fails.png',
          },
        },
        {
          l: 'No photo → initial',
          p: { name: 'Bruno Díaz', userId: 'u-1002' },
        },
        { l: 'Single-word name', p: { name: 'Carla', userId: 'u-1003' } },
        { l: 'Missing name → icon', p: { userId: 'u-1004' } },
        { l: 'Missing name and id → icon, neutral', p: {} },
        { l: 'No id → neutral', p: { name: 'Elena Sosa' } },
      ].map((x) => (
        <div
          key={x.l}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            width: 120,
            textAlign: 'center',
          }}
        >
          <Avatar size="lg" {...x.p} />
          <span style={caption}>{x.l}</span>
        </div>
      ))}
    </div>
  ),
};

export const Stack: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <AvatarStack items={PEOPLE.slice(0, 1)} />
      <AvatarStack items={PEOPLE.slice(0, 2)} />
      <AvatarStack items={PEOPLE.slice(0, 3)} />
      <AvatarStack items={PEOPLE} />
      <AvatarStack items={PEOPLE} size="sm" />
      <AvatarStack items={PEOPLE} size="lg" />
    </div>
  ),
};

const Person = ({
  p,
  size = 'md',
  decorative = true,
}: {
  p: (typeof PEOPLE)[number];
  size?: AvatarSize;
  decorative?: boolean;
}) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <Avatar name={p.name} userId={p.id} size={size} decorative={decorative} />
    <span style={{ fontSize: 14 }}>{p.name}</span>
  </span>
);

export const InContext: Story = {
  name: 'Realistic usage',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 16,
      }}
    >
      <div style={card}>
        <h4 style={h}>Table row · SM</h4>
        {PEOPLE.slice(0, 3).map((p) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: '1px solid var(--color-border-neutral-rest)',
            }}
          >
            <Person p={p} size="sm" />
            <span style={caption}>WO #{p.id.slice(-3)}</span>
          </div>
        ))}
      </div>
      <div style={card}>
        <h4 style={h}>Dropdown / user selector · SM</h4>
        {PEOPLE.slice(0, 4).map((p, i) => (
          <div
            key={p.id}
            style={{
              padding: '6px 8px',
              borderRadius: 'var(--radius-xs)',
              background:
                i === 1
                  ? 'var(--color-surface-neutral-soft-rest)'
                  : 'transparent',
            }}
          >
            <Person p={p} size="sm" />
          </div>
        ))}
      </div>
      <div style={card}>
        <h4 style={h}>Card · LG</h4>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Avatar
            name={PEOPLE[0].name}
            userId={PEOPLE[0].id}
            size="lg"
            decorative
          />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              {PEOPLE[0].name}
            </div>
            <div style={caption}>Maintenance technician</div>
          </div>
        </div>
      </div>
      <div style={card}>
        <h4 style={h}>Assignment · MD</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <AvatarStack items={PEOPLE} />
          <span style={caption}>6 assigned</span>
        </div>
      </div>
      <div style={card}>
        <h4 style={h}>Profile · XL</h4>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Avatar name="Ana Torres" userId="u-1001" src={PHOTO} size="xl" />
          <Avatar name="Bruno Díaz" userId="u-1002" size="xl" />
        </div>
      </div>
      <div style={card}>
        <h4 style={h}>Inline mention · XS</h4>
        <p style={{ fontSize: 14, margin: 0 }}>
          Assigned to <Person p={PEOPLE[2]} size="xs" /> by{' '}
          <Person p={PEOPLE[3]} size="xs" />
        </p>
      </div>
    </div>
  ),
};

export const DoAndDont: Story = {
  name: "Do and don't",
  render: () => {
    const box = (ok: boolean) => ({
      ...card,
      borderColor: ok
        ? 'var(--color-border-success-rest, #3a7)'
        : 'var(--color-border-error-rest, #d44)',
    });
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        <div style={box(true)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <Avatar name="Ana Torres" userId="u-1001" />
            <Avatar name="Ana Torres" userId="u-1001" size="lg" />
          </div>
          <strong style={{ fontSize: 13 }}>Do</strong>
          <p style={caption}>
            Pass the stable `userId`: the same person gets the same color
            everywhere.
          </p>
        </div>
        <div style={box(true)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <Person p={PEOPLE[0]} />
          </div>
          <strong style={{ fontSize: 13 }}>Do</strong>
          <p style={caption}>
            Mark it `decorative` when the name is written beside it, so it is
            not read twice.
          </p>
        </div>
        <div style={box(false)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <Avatar name="Ana Torres" color={2} />
            <Avatar name="Ana Torres" color={9} />
          </div>
          <strong style={{ fontSize: 13 }}>Don&apos;t</strong>
          <p style={caption}>
            Don&apos;t give one person different colors, or pick a color by hand
            in the product (`color` is for previews).
          </p>
        </div>
        <div style={box(false)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <span
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Avatar name="Ana" color={10} />{' '}
              <span style={{ fontSize: 13, color: 'var(--color-text-error)' }}>
                Overdue
              </span>
            </span>
          </div>
          <strong style={{ fontSize: 13 }}>Don&apos;t</strong>
          <p style={caption}>
            Don&apos;t use avatar colors for status, priority, role, permission
            or alerts.
          </p>
        </div>
        <div style={box(false)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <span
              style={{
                ...caption,
                border: '1px solid var(--color-border-neutral-rest)',
                borderRadius: 999,
                padding: '2px 10px',
              }}
            >
              AT
            </span>
          </div>
          <strong style={{ fontSize: 13 }}>Don&apos;t</strong>
          <p style={caption}>
            Don&apos;t use two letters, heavier weights, borders, shadows or
            gradients.
          </p>
        </div>
        <div style={box(false)}>
          <div style={{ ...row, marginBottom: 12 }}>
            <Avatar name="Ana Torres" userId="u-1001" tabIndex={0} />
          </div>
          <strong style={{ fontSize: 13 }}>Don&apos;t</strong>
          <p style={caption}>
            Don&apos;t add presence, status or click behavior to the Avatar:
            wrap it in a button or put a badge next to it.
          </p>
        </div>
      </div>
    );
  },
};

export const Distribution: Story = {
  name: 'Color from user id (distribution)',
  render: () => {
    const counts = Array.from({ length: 10 }, () => 0);
    for (let i = 0; i < 1000; i += 1)
      counts[(getAvatarColor(`user-${i}`) as number) - 1] += 1;
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          maxWidth: 420,
        }}
      >
        {AVATAR_COLORS.map((c, i) => (
          <div
            key={c.token}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <span style={{ ...caption, width: 80 }}>{c.name}</span>
            <div
              style={{
                height: 12,
                width: counts[i] * 2.5,
                background: `var(${c.token})`,
                borderRadius: 4,
              }}
            />
            <span style={caption}>{counts[i]}</span>
          </div>
        ))}
        <span style={caption}>1,000 ids (user-0 … user-999) → 10 colors.</span>
      </div>
    );
  },
};
