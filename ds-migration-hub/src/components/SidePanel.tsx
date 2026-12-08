import { Dialog, Flex, IconButton, Text } from '@radix-ui/themes';
import type { ReactNode } from 'react';

/** Right-side detail panel (full screen on phones). Built on Radix Dialog for focus trap and Esc. */
export function SidePanel({ open, onOpenChange, title, subtitle, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content className="side-panel" aria-describedby={undefined}>
        <Flex className="side-panel__head" justify="between" align="start" gap="3">
          <div>
            <Dialog.Title className="side-panel__title">{title}</Dialog.Title>
            {subtitle && <Text as="div" size="2" color="gray">{subtitle}</Text>}
          </div>
          <Dialog.Close>
            <IconButton variant="ghost" color="gray" aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
            </IconButton>
          </Dialog.Close>
        </Flex>
        <div className="side-panel__body">{children}</div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
