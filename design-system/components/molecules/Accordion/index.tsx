import React, { createContext, forwardRef, useContext, useId } from 'react';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { Text } from '../../atoms/Text';
import { ACCORDION_TITLE_VARIANT } from './constants';
import { Button } from '../../atoms/Button';
import {
  Action,
  Aside,
  Body,
  Content,
  Header,
  Icon,
  Item as ItemRoot,
  Root as RootPrimitive,
  Title,
  Trigger,
} from './styled';
import type {
  AccordionChevron,
  AccordionItemProps,
  AccordionRootProps,
  AccordionSize,
} from './types';

const Context = createContext<{
  size: AccordionSize;
  chevron: AccordionChevron;
}>({ size: 'md', chevron: 'trailing' });

/** Holds which items are open: `type="single"` (one at a time) or `"multiple"`. */
const Root = forwardRef<HTMLDivElement, AccordionRootProps>(
  ({ size = 'md', chevron = 'trailing', ...props }, ref) => (
    <Context.Provider value={{ size, chevron }}>
      <RootPrimitive
        ref={ref}
        data-size={size}
        {...(props as React.ComponentProps<typeof RootPrimitive>)}
      />
    </Context.Provider>
  ),
);
Root.displayName = 'Accordion.Root';

/** One section: a header you press to open it, and its content. */
const Item = forwardRef<HTMLDivElement, AccordionItemProps>(
  (
    { title, icon, badge, actions, children, 'data-testid': testId, ...props },
    ref,
  ) => {
    const { size, chevron } = useContext(Context);
    const titleId = useId();
    const trigger = (
      <Trigger
        aria-labelledby={titleId}
        data-testid={testId ? `${testId}-trigger` : undefined}
      >
        <IconChevronDownSmall aria-hidden />
      </Trigger>
    );
    return (
      <ItemRoot ref={ref} data-testid={testId} {...props}>
        <Header>
          {chevron === 'leading' ? trigger : null}
          {icon ? <Icon aria-hidden>{icon}</Icon> : null}
          <Title id={titleId}>
            <Text variant={ACCORDION_TITLE_VARIANT[size]} as="span">
              {title}
            </Text>
          </Title>
          {badge ? <Aside>{badge}</Aside> : null}
          {actions && actions.length > 0 ? (
            <Action>
              {actions.slice(0, 2).map((action, index) => (
                <Button
                  key={action.label}
                  variant="outline"
                  intent="neutral"
                  size="sm"
                  disabled={props.disabled || action.disabled}
                  onClick={action.onClick}
                  data-testid={testId ? `${testId}-action-${index}` : undefined}
                >
                  {action.label}
                </Button>
              ))}
            </Action>
          ) : null}
          {chevron === 'trailing' ? trigger : null}
        </Header>
        <Content data-testid={testId ? `${testId}-content` : undefined}>
          <Body>{children}</Body>
        </Content>
      </ItemRoot>
    );
  },
);
Item.displayName = 'Accordion.Item';

/**
 * Groups content into sections that open and close, so people scan a long
 * page and open only what they need. Built on the headless Radix Accordion
 * (Enter / Space toggle, arrows move between headers, Home / End jump).
 *
 * - `size` sm 40 · md 44 ✦ · lg 48 (header height). Titles are semibold:
 *   12px (sm), 14px (md) and 16px (lg).
 * - `chevron="trailing"` ✦ (right) or `"leading"`.
 * - Each `Accordion.Item` takes a `title`, optional `icon`, `badge` and up to
 *   two `actions` (small outline buttons, text only) between the badge and the
 *   chevron. Titles are semibold.
 *
 * @example
 * <Accordion.Root type="single" collapsible defaultValue="a">
 *   <Accordion.Item value="a" title="Details">…</Accordion.Item>
 *   <Accordion.Item value="b" title="History" badge={<Badge>3</Badge>}>…</Accordion.Item>
 * </Accordion.Root>
 */
export const Accordion = { Root, Item };

export { ACCORDION_TITLE_VARIANT } from './constants';
export type {
  AccordionRootProps,
  AccordionItemProps,
  AccordionSize,
  AccordionChevron,
} from './types';
export default Accordion;
