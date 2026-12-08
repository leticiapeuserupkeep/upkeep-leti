import type { Meta, StoryObj } from '@storybook/react';
import { Flex } from '@radix-ui/themes';
import { Text } from 'design-system/components/atoms/Text';
import { AuthPageShell, AuthCard, AuthCardHeader } from './index';

const meta: Meta = {
  title: 'Components/Layouts/AuthLayout',
  parameters: { layout: 'centered' },
};

export default meta;

/* ---------- AuthPageShell ---------- */

export const ShellDefault: StoryObj = {
  name: 'AuthPageShell / Default',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <AuthPageShell>
      <AuthCard>
        <AuthCardHeader title="Welcome" subtitle="Log in to continue" />
        <Text variant="body1" color="muted">
          Form content goes here
        </Text>
      </AuthCard>
    </AuthPageShell>
  ),
};

/* ---------- AuthCard ---------- */

export const CardDefault: StoryObj = {
  name: 'AuthCard / Default',
  render: () => (
    <AuthCard>
      <Text variant="body1">Card content without footer</Text>
    </AuthCard>
  ),
};

export const CardWithFooter: StoryObj = {
  name: 'AuthCard / With Footer',
  render: () => (
    <AuthCard
      footer={
        <Flex justify="center" p="4">
          <Text variant="body2" color="accent">
            Footer action link
          </Text>
        </Flex>
      }
    >
      <Text variant="body1">Card with a footer section</Text>
    </AuthCard>
  ),
};

export const CardCustomWidth: StoryObj = {
  name: 'AuthCard / Custom Max Width',
  render: () => (
    <AuthCard maxWidth="540px">
      <Text variant="body1">Wider card (540px)</Text>
    </AuthCard>
  ),
};

/* ---------- AuthCardHeader ---------- */

export const HeaderWithSubtitle: StoryObj = {
  name: 'AuthCardHeader / With Subtitle',
  render: () => (
    <AuthCard>
      <AuthCardHeader title="Log In" subtitle="Continue to UpKeep" />
    </AuthCard>
  ),
};

export const HeaderWithoutSubtitle: StoryObj = {
  name: 'AuthCardHeader / Without Subtitle',
  render: () => (
    <AuthCard>
      <AuthCardHeader title="Forgot Password" />
    </AuthCard>
  ),
};

export const HeaderLongContent: StoryObj = {
  name: 'AuthCardHeader / Long Title and Subtitle',
  render: () => (
    <AuthCard>
      <AuthCardHeader
        title="Welcome to UpKeep!"
        subtitle="Enter your information and a password to get started."
      />
    </AuthCard>
  ),
};
