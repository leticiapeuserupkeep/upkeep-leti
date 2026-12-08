import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from '@radix-ui/themes';
import PasswordField from './index';

const meta: Meta<typeof PasswordField> = {
  title: 'Components/Molecules/PasswordField',
  component: PasswordField,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PasswordField>;

export const Default: Story = {
  args: {
    label: 'Password',
    required: true,
    placeholder: 'Enter password',
    showPasswordLabel: 'Show password',
    hidePasswordLabel: 'Hide password',
  },
};

export const WithHint: Story = {
  args: {
    ...Default.args,
    hint: 'Must be at least 10 characters',
  },
};

export const WithError: Story = {
  args: {
    ...Default.args,
    error: 'Password is too short',
  },
};

export const AllStates: Story = {
  render: () => (
    <Flex direction="column" gap="5">
      <PasswordField
        label="Default"
        showPasswordLabel="Show password"
        hidePasswordLabel="Hide password"
      />
      <PasswordField
        label="Required"
        required
        showPasswordLabel="Show password"
        hidePasswordLabel="Hide password"
      />
      <PasswordField
        label="With error"
        required
        error="Password is required"
        showPasswordLabel="Show password"
        hidePasswordLabel="Hide password"
      />
    </Flex>
  ),
};
