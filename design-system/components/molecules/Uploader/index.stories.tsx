import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Uploader } from './index';
import type { UploaderStatus } from './types';

const meta: Meta<typeof Uploader> = {
  title: 'Components/Molecules/Uploader',
  component: Uploader,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Adds files by dragging them onto the zone or pressing Browse. Flat neutral at rest; light gray while uploading; blue while a file is dragged over it; red on error. You own the upload: `onFilesSelected` gives you the files, then set `status` (`idle` / `uploading` / `error`). Optional `label` with a ghost `labelAction`, and `helper` below. Sizes md ✦ and sm.',
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div style={{ width: 600 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    size: 'md',
    status: 'idle',
    description: 'Max File Size: 30MB',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    status: {
      control: 'inline-radio',
      options: ['idle', 'uploading', 'error'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof Uploader>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Uploader description="Max File Size: 30MB" />
      <Uploader status="uploading" fileName="filename.png" />
      <Uploader status="error" description="Max File Size: 30MB" />
    </div>
  ),
};

export const Small: Story = {
  render: () => (
    <div style={{ width: 480 }}>
      <Uploader size="sm" description="Max File Size: 30MB" />
    </div>
  ),
};

export const WithLabelAndHelper: Story = {
  render: () => (
    <Uploader
      label="Upload file(s)"
      labelAction={{ label: 'Select from saved files' }}
      description="Max File Size: 30MB"
      helper="Upload up to 3 files"
    />
  ),
};

export const Interactive: Story = {
  render: () => {
    const [status, setStatus] = useState<UploaderStatus>('idle');
    const [name, setName] = useState('');
    return (
      <Uploader
        accept="image/*,.pdf"
        description="Images or PDF · Max File Size: 30MB"
        status={status}
        fileName={name}
        onFilesSelected={(files) => {
          setName(files[0].name);
          setStatus('uploading');
          setTimeout(() => setStatus('idle'), 1500);
        }}
      />
    );
  },
};
