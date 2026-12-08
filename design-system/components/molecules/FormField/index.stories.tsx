import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { Flex } from '@radix-ui/themes';
import { IconMagnifyingGlass } from 'design-system/icons/outlined';
import FormField from './index';
import PasswordField from '../PasswordField';
import { Button } from '../../atoms/Button';
import { INPUT_SIZES } from '../../atoms/Input/constants';

const meta: Meta<typeof FormField> = {
  title: 'Components/Molecules/FormField',
  component: FormField,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Labeled text input with hint and error. Matches the Figma Web Kit',
          '[text-field](https://www.figma.com/design/5JtLxTEzJmRYyB1Hj2RJKE/UpKeep-%E2%80%A2-Web-Kit?node-id=17-10898) with Label on.',
          'Composes the DS **Input** atom, so it takes `size`, `leadingIcon` and `trailing` too.',
          'The label is regular weight and scales with `size`: sm → Body 3, md → Body 2, lg/xl → Body 1.',
        ].join('\n'),
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof FormField>;

export const Playground: Story = {
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    placeholder: { control: 'text' },
    type: { control: 'select', options: ['text', 'email', 'password'] },
    disabled: { control: 'boolean' },
    size: { control: 'inline-radio', options: INPUT_SIZES },
  },
  args: {
    label: 'Email',
    placeholder: 'you@company.com',
    type: 'email',
  },
};

export const WithHint: Story = {
  args: {
    label: 'Password',
    type: 'password',
    hint: 'Must be at least 8 characters',
    placeholder: 'Enter password',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    type: 'email',
    error: 'Please enter a valid email address',
    placeholder: 'you@company.com',
  },
};

export const ErrorOverridesHint: Story = {
  name: 'Error Overrides Hint',
  args: {
    label: 'Password',
    type: 'password',
    hint: 'Must be at least 8 characters',
    error: 'Password is too short',
    placeholder: 'Enter password',
  },
};

export const AllStates: Story = {
  render: () => (
    <Flex direction="column" gap="5">
      <FormField label="Default" placeholder="Type here" />
      <FormField
        label="With Hint"
        placeholder="you@company.com"
        hint="We'll never share your email"
      />
      <FormField
        label="With Error"
        placeholder="you@company.com"
        error="Email is required"
      />
      <FormField label="Disabled" placeholder="Cannot edit" disabled />
    </Flex>
  ),
};

/** Label and input scale together on the shared control scale. */
export const Sizes: Story = {
  render: () => (
    <Flex direction="column" gap="5" style={{ width: 320 }}>
      {INPUT_SIZES.map((size) => (
        <FormField
          key={size}
          size={size}
          label={`Size ${size}`}
          placeholder="you@company.com"
          hint="Hint text stays Body 3"
        />
      ))}
    </Flex>
  ),
};

export const WithIcon: Story = {
  args: {
    label: 'Search',
    placeholder: 'Search assets',
    leadingIcon: <IconMagnifyingGlass />,
  },
};

/**
 * Pilot (Login): fields and the primary button share `lg` (40px), so the
 * form reads as one column of equal-height controls.
 */
export const AuthFormPilot: Story = {
  render: () => (
    <Flex direction="column" gap="4" style={{ width: 360 }}>
      <FormField
        size="lg"
        label="Email"
        required
        placeholder="you@company.com"
        type="email"
      />
      <PasswordField
        size="lg"
        label="Password"
        required
        placeholder="Enter password"
        showPasswordLabel="Show password"
        hidePasswordLabel="Hide password"
      />
      <Button size="lg">Sign in</Button>
    </Flex>
  ),
};
