import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconBell } from 'design-system/icons/outlined';
import { IconBox2 } from 'design-system/icons/outlined';
import { IconCalendar1 } from 'design-system/icons/outlined';
import { IconCircleQuestionmark } from 'design-system/icons/outlined';
import { IconClipboard2 } from 'design-system/icons/outlined';
import { IconCreditCard1 } from 'design-system/icons/outlined';
import { IconFiles } from 'design-system/icons/outlined';
import { IconLineChart1 } from 'design-system/icons/outlined';
import { IconMapPin } from 'design-system/icons/outlined';
import { IconPeople } from 'design-system/icons/outlined';
import { IconRocket } from 'design-system/icons/outlined';
import { IconSettingsGear1 } from 'design-system/icons/outlined';
import { IconSparkle } from 'design-system/icons/outlined';
import { IconSquareGridCircle } from 'design-system/icons/outlined';
import { IconTruck } from 'design-system/icons/outlined';
import { Avatar } from '../../atoms/Avatar';
import { IconButton } from '../../atoms/Button';
import { SideNav } from './index';
import type { SideNavSection } from './index';

const meta: Meta<typeof SideNav> = {
  title: 'Components/Molecules/SideNav',
  component: SideNav,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          "The app's side navigation (Figma navigation-side 2.0). A header with the logo and the notification / avatar controls, groups of pages with a collapsible capital-letter title, rows with an icon, a label, and a footer with the modules button and help / settings.",
          '',
          '- **Current page:** `value` marks one row (`aria-current="page"`, gray background). Hover is a lighter gray.',
          '- **Minimized:** 56px, one icon per group; hovering an icon opens a floating menu to its right with the pages of the group, so you can switch section without opening the sidebar. Header and footer stack in a column.',
          '- **Account button:** `account` shows who you are working as (avatar, name, detail and a chevron) under the header; the app wires its switcher menu to it. Minimized it shows only the avatar.',
          '- **Setup button:** `setup` adds "Setup your account" under the header with a progress ring: a white card, solid blue while its page is current; minimized it shrinks to the ring.',
          '- **Links:** rows with `href` render an `a`; pass a router `linkComponent` for client-side navigation.',
          '- It only draws: the current page, the links and which product shows stay with the screen.',
        ].join('\n'),
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SideNav>;

const SECTIONS: SideNavSection[] = [
  {
    key: 'core',
    title: 'Core',
    icon: <IconClipboard2 />,
    items: [
      { key: 'work-orders', label: 'Work Orders', icon: <IconClipboard2 /> },
      { key: 'scheduler', label: 'Scheduler', icon: <IconCalendar1 /> },
      {
        key: 'intelligence',
        label: 'Intelligence',
        icon: <IconSparkle />,
      },
      { key: 'requests', label: 'Requests', icon: <IconFiles /> },
    ],
  },
  {
    key: 'studio',
    title: 'Studio',
    icon: <IconRocket />,
    items: [
      { key: 'browse', label: 'Browse Apps', icon: <IconRocket /> },
      {
        key: 'installed',
        label: 'Installed Apps',
        icon: <IconBox2 />,
      },
    ],
  },
  {
    key: 'analytics',
    title: 'Data & Analytics',
    icon: <IconLineChart1 />,
    items: [{ key: 'analytics', label: 'Analytics', icon: <IconLineChart1 /> }],
  },
  {
    key: 'resources',
    title: 'Resources',
    icon: <IconBox2 />,
    items: [
      { key: 'assets', label: 'Assets', icon: <IconBox2 /> },
      { key: 'locations', label: 'Locations', icon: <IconMapPin /> },
      { key: 'people', label: 'People & Teams', icon: <IconPeople /> },
    ],
  },
  {
    key: 'fleet',
    title: 'Fleet Maintenance',
    icon: <IconTruck />,
    items: [{ key: 'vehicles', label: 'Vehicles', icon: <IconTruck /> }],
  },
];

const Trailing = () => (
  <>
    <IconButton
      variant="ghost"
      intent="neutral"
      size="lg"
      aria-label="Notifications"
      icon={<IconBell />}
    />
    <Avatar name="Ana" />
  </>
);

const Footer = () => (
  <>
    <IconButton
      variant="soft"
      intent="neutral"
      aria-label="Modules"
      icon={<IconSquareGridCircle />}
    />
    <div style={{ display: 'flex' }}>
      <IconButton
        variant="ghost"
        intent="neutral"
        aria-label="Help"
        icon={<IconCircleQuestionmark />}
      />
      <IconButton
        variant="ghost"
        intent="neutral"
        aria-label="Billing"
        icon={<IconCreditCard1 />}
      />
      <IconButton
        variant="ghost"
        intent="neutral"
        aria-label="Settings"
        icon={<IconSettingsGear1 />}
      />
    </div>
  </>
);

const Logo = () => <strong style={{ fontSize: 18 }}>UpKeep</strong>;

const Demo = ({ minimized = false }: { minimized?: boolean }) => {
  const [value, setValue] = useState('work-orders');
  const [setupOpen, setSetupOpen] = useState(false);
  return (
    <div style={{ height: '100vh' }}>
      <SideNav
        sections={SECTIONS}
        value={setupOpen ? '' : value}
        onValueChange={(k) => {
          setSetupOpen(false);
          setValue(k);
        }}
        account={{
          name: 'Tastemade',
          detail: 'ana@tastemade.com',
          avatar: <Avatar name="Tastemade" color={3} />,
        }}
        setup={{
          label: 'Setup your account',
          progress: 35,
          current: setupOpen,
          onClick: () => setSetupOpen(true),
        }}
        minimized={minimized}
        logo={<Logo />}
        trailing={<Trailing />}
        footer={<Footer />}
        data-testid="side-nav"
      />
    </div>
  );
};

export const Expanded: Story = { render: () => <Demo /> };

export const Minimized: Story = { render: () => <Demo minimized /> };

export const FoldedGroups: Story = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <SideNav
        sections={SECTIONS}
        value="assets"
        defaultCollapsed={['core', 'studio', 'analytics']}
        logo={<Logo />}
        trailing={<Trailing />}
        footer={<Footer />}
      />
    </div>
  ),
};
