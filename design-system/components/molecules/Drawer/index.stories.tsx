import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Drawer, DRAWER_SIZES } from './index';
import type { DrawerContentProps } from './index';
import { Button } from '../../atoms/Button';
import FormField from '../FormField';
import { Text } from '../../atoms/Text';
import { Badge } from '../../atoms/Badge';
import { IconButton } from '../../atoms/Button';
import { Tabs } from '../Tabs';
import { EmptyState } from '../EmptyState';
import { IconPencil } from 'design-system/icons/outlined';
import { IconExpand45 } from 'design-system/icons/outlined';
import { IconBookmark } from 'design-system/icons/outlined';
import { IconCircleDashed } from 'design-system/icons/outlined';
import { IconClipboard } from 'design-system/icons/outlined';
import { IconSquareChecklist } from 'design-system/icons/outlined';
import { IconToolbox } from 'design-system/icons/outlined';
import { IconGauge } from 'design-system/icons/outlined';
import { IconFiles } from 'design-system/icons/outlined';
import { IconLayersTwo } from 'design-system/icons/outlined';
import { IconPlay } from 'design-system/icons/filled';
import { IconQrCode } from 'design-system/icons/outlined';
import { IconDotGrid1x3Horizontal } from 'design-system/icons/outlined';

type Args = Pick<DrawerContentProps, 'size'> & { side: 'left' | 'right' };

const meta: Meta<Args> = {
  title: 'Components/Molecules/Drawer',
  parameters: {
    layout: 'centered',
    docs: {
      story: { inline: false, iframeHeight: 560 },
      description: {
        component: [
          'A panel on the right (or left) edge of the window, full height, that slides in. Same parts as Dialog: `Drawer.Root` › `Drawer.Content` › `Drawer.Header`, `Drawer.Body`, `Drawer.Footer`.',
          '',
          '- **size** is the width: sm 400 · md 480 ✦ · lg 640. Narrow windows get the full width.',
          '- **side**: `right` ✦ or `left`.',
          '- Header, body (scrolls) and footer follow the Dialog spacing: 24px sides, footer bar with md buttons.',
          '- Slides in slow, out faster; focus trap, Escape, scroll lock and return focus come from Radix.',
          '- Use it to edit or inspect a record without leaving the page; use **Dialog** for short, focused tasks.',
        ].join('\n'),
      },
    },
  },
  args: { size: 'md', side: 'right' },
  argTypes: {
    size: { control: 'inline-radio', options: DRAWER_SIZES },
    side: { control: 'inline-radio', options: ['right', 'left'] },
  },
};
export default meta;
type Story = StoryObj<Args>;

const Form = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <FormField label="Name" value="Building 4" onChange={() => {}} />
    <FormField label="Address" value="1 Main St" onChange={() => {}} />
    <Text variant="bodySm" color="subtle" as="p">
      Changes apply to every asset in this location.
    </Text>
  </div>
);

export const Playground: Story = {
  render: ({ size, side }) => (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button>Open drawer</Button>
      </Drawer.Trigger>
      <Drawer.Content size={size} side={side}>
        <Drawer.Header title="Edit location" subtitle="Headquarters" />
        <Drawer.Body>
          <Form />
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button variant="outline" intent="neutral">
              Cancel
            </Button>
          </Drawer.Close>
          <Button>Save</Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  ),
};

export const LongContent: Story = {
  render: ({ size, side }) => (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button>Open long drawer</Button>
      </Drawer.Trigger>
      <Drawer.Content size={size} side={side}>
        <Drawer.Header
          title="Activity"
          subtitle="Scrolls under a fixed header"
        />
        <Drawer.Body>
          {Array.from({ length: 30 }, (_, i) => (
            <Text
              key={i}
              variant="bodySm"
              as="p"
              style={{ margin: '0 0 12px' }}
            >
              Work order #{1000 + i} was updated.
            </Text>
          ))}
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button>Done</Button>
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  ),
};

export const LeftSide: Story = {
  args: { side: 'left' },
  render: Playground.render,
};

const TABS = [
  'Details',
  'Sub-assets',
  'Reliability',
  'Work orders',
  'Inspections',
  'Parts',
  'Files',
  'Meters',
  'Sensors',
  'Activity',
];

export const RecordDetail: Story = {
  name: 'Record detail (header, tabs, sections)',
  args: { size: 'lg' },
  parameters: { docs: { story: { inline: false, iframeHeight: 640 } } },
  render: function Render({ size, side }) {
    const nav = useSectionTabs();
    return (
      <Drawer.Root defaultOpen>
        <Drawer.Trigger asChild>
          <Button>Open asset</Button>
        </Drawer.Trigger>
        <Drawer.Content size={size} side={side} aria-label="Asset detail">
          <Drawer.DetailHeader
            title="asase"
            description="Refrigerated air dryer for plant compressed air system. 500 CFM capacity, -40°F dewpoint."
            badge={
              <Badge variant="soft" intent="success" size="xs">
                Operational
              </Badge>
            }
            actions={
              <>
                <IconButton
                  variant="outline"
                  intent="neutral"
                  aria-label="QR code"
                  icon={<IconQrCode />}
                />
                <IconButton
                  variant="outline"
                  intent="neutral"
                  aria-label="Edit"
                  icon={<IconPencil />}
                />
              </>
            }
            moreAction={
              <IconButton
                variant="outline"
                intent="neutral"
                aria-label="More"
                icon={<IconDotGrid1x3Horizontal />}
              />
            }
            endActions={
              <IconButton
                variant="ghost"
                intent="neutral"
                size="sm"
                aria-label="View full size"
                icon={<IconExpand45 />}
              />
            }
            tabs={
              <Tabs.Root value={nav.tab} size="md" onValueChange={nav.onTab}>
                <Tabs.List divider={false}>
                  {TABS.map((t) => (
                    <Tabs.Trigger key={t} value={t}>
                      {t}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
              </Tabs.Root>
            }
          />
          <Drawer.Body>
            <DemoSections open={nav.open} onOpenChange={nav.setOpen} />
          </Drawer.Body>
          <Drawer.Pager />
        </Drawer.Content>
      </Drawer.Root>
    );
  },
};

/** Icons the product already uses for these records (PM detail drawer, Meters list); the rest fall back to the magnifier. */
const SECTION_ICONS: Record<string, React.ReactNode> = {
  'Work orders': <IconClipboard />,
  Inspections: <IconSquareChecklist />,
  Parts: <IconToolbox />,
  Meters: <IconGauge />,
  Files: <IconFiles />,
};

const slug = (t: string) => t.toLowerCase().replace(/\s+/g, '-');

/** Open sections, and what a tab does: open its section and scroll to it. */
const useSectionTabs = () => {
  const [open, setOpen] = useState<string[]>(['details', 'reliability']);
  const [tab, setTab] = useState('Details');
  const pause = Drawer.useSectionSpy((value) => {
    const match = TABS.find((t) => slug(t) === value);
    if (match) setTab(match);
  });
  const onTab = (next: string) => {
    pause();
    setTab(next);
    const value = slug(next);
    setOpen((o) => (o.includes(value) ? o : [...o, value]));
    requestAnimationFrame(() => Drawer.scrollToSection(value));
  };
  return { open, setOpen, tab, onTab };
};

const DemoSections = ({
  open,
  onOpenChange,
}: {
  open: string[];
  onOpenChange: (v: string[]) => void;
}) => (
  <Drawer.Sections value={open} onValueChange={onOpenChange}>
    <Drawer.Section value="details" title="Details">
      <Drawer.Properties items={DETAILS} />
    </Drawer.Section>
    <Drawer.Section
      value="sub-assets"
      title="Sub-assets"
      actions={[{ label: 'Add' }]}
    >
      <EmptyState
        size="sm"
        icon={<IconLayersTwo />}
        title="No sub-assets yet"
        description="Use Add in the header to create the first one."
      />
    </Drawer.Section>
    <Drawer.Section value="reliability" title="Reliability">
      <Drawer.Properties
        items={[
          {
            label: 'Operational status',
            value: (
              <Badge variant="soft" intent="success" size="sm">
                Operational
              </Badge>
            ),
          },
          { label: 'Uptime', value: '100%' },
        ]}
      />
    </Drawer.Section>
    {TABS.slice(3).map((t) => (
      <Drawer.Section key={t} value={slug(t)} title={t}>
        <EmptyState
          size="sm"
          icon={SECTION_ICONS[t]}
          kind={SECTION_ICONS[t] ? 'empty' : 'no-results'}
          title={
            SECTION_ICONS[t]
              ? `No ${t.toLowerCase()} yet`
              : `No ${t.toLowerCase()} found`
          }
          description="Nothing to show here yet."
        />
      </Drawer.Section>
    ))}
  </Drawer.Sections>
);

const DETAILS = [
  { label: 'Model', value: '—' },
  { label: 'Barcode / ID', value: '—' },
  { label: 'Created', value: 'Sep 14, 2026 03:38 PM by Operator le Peuser' },
  { label: 'Last updated', value: 'Sep 14, 2026 03:38 PM' },
];

export const WorkOrderDetail: Story = {
  name: 'Work order detail (id, title, status + timer in the footer)',
  args: { size: 'lg' },
  parameters: { docs: { story: { inline: false, iframeHeight: 640 } } },
  render: function Render({ size, side }) {
    const nav = useSectionTabs();
    return (
      <Drawer.Root defaultOpen>
        <Drawer.Trigger asChild>
          <Button>Open work order</Button>
        </Drawer.Trigger>
        <Drawer.Content size={size} side={side} aria-label="Work order detail">
          <Drawer.DetailHeader
            overline="WO 234"
            title="Forklift FL Daily pre shift inspection"
            description="Refrigerated air dryer for plant compressed air system. 500 CFM capacity, -40°F dewpoint. Runs two shifts a day and feeds the packaging line, the paint booth and the pneumatic tools in the maintenance shop. Check the filters weekly, drain the condensate every morning and log the inlet temperature before each shift starts."
            actions={
              <>
                <IconButton
                  variant="outline"
                  intent="neutral"
                  aria-label="Save"
                  icon={<IconBookmark />}
                />
                <IconButton
                  variant="outline"
                  intent="neutral"
                  aria-label="Edit"
                  icon={<IconPencil />}
                />
              </>
            }
            moreAction={
              <IconButton
                variant="outline"
                intent="neutral"
                aria-label="More"
                icon={<IconDotGrid1x3Horizontal />}
              />
            }
            endActions={
              <IconButton
                variant="ghost"
                intent="neutral"
                aria-label="View full size"
                icon={<IconExpand45 />}
              />
            }
            tabs={
              <Tabs.Root value={nav.tab} size="md" onValueChange={nav.onTab}>
                <Tabs.List divider={false}>
                  {TABS.map((t) => (
                    <Tabs.Trigger key={t} value={t}>
                      {t}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
              </Tabs.Root>
            }
          />
          <Drawer.Body>
            <DemoSections open={nav.open} onOpenChange={nav.setOpen} />
          </Drawer.Body>
          <Drawer.Pager
            actions={
              <>
                <Button
                  variant="solid"
                  intent="neutral"
                  leadingIcon={<IconCircleDashed />}
                >
                  Open
                </Button>
                <Button variant="solid" trailingIcon={<IconPlay />}>
                  Start Timer
                </Button>
              </>
            }
          />
        </Drawer.Content>
      </Drawer.Root>
    );
  },
};
