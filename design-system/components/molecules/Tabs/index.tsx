import React, { createContext, forwardRef, useContext } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Tabs as TabsPrimitive } from 'radix-ui';
import {
  Chip,
  Content as ContentRoot,
  List as ListRoot,
  Trigger as TriggerRoot,
} from './styled';
import type {
  TabsContentProps,
  TabsListProps,
  TabsRootProps,
  TabsSize,
  TabsTriggerProps,
} from './types';

const SizeContext = createContext<TabsSize>('md');

/** Holds the value; controlled (`value` + `onValueChange`) or not (`defaultValue`). */
const Root = forwardRef<HTMLDivElement, TabsRootProps>(
  ({ size = 'md', ...props }, ref) => (
    <SizeContext.Provider value={size}>
      <TabsPrimitive.Root ref={ref} data-size={size} {...props} />
    </SizeContext.Provider>
  ),
);
Root.displayName = 'Tabs.Root';

/** The row of tabs, with a 1px line under it. Scrolls sideways when it does not fit. */
const List = forwardRef<HTMLDivElement, TabsListProps>(
  ({ divider = true, ...props }, ref) => (
    <ListRoot ref={ref} $divider={divider} {...props} />
  ),
);
List.displayName = 'Tabs.List';

/** One tab: optional icon + label. Selected: medium text and a 2px blue underline. */
const Trigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ icon, children, ...props }, ref) => {
    const size = useContext(SizeContext);
    return (
      <TriggerRoot ref={ref} $size={size} {...props}>
        <Chip>
          {icon}
          {children}
        </Chip>
      </TriggerRoot>
    );
  },
);
Trigger.displayName = 'Tabs.Trigger';

/** The panel for one tab. */
const Content = forwardRef<HTMLDivElement, TabsContentProps>((props, ref) => (
  <ContentRoot ref={ref} {...props} />
));
Content.displayName = 'Tabs.Content';

/**
 * Tabs switch between views of the same page or panel. Built on the headless
 * Radix Tabs (keyboard: arrows move, Home / End jump; focus ring on the tab)
 * and styled from the Web Kit (Figma: Tabs › _trigger-tab).
 *
 * - `size="md"` (40px, pages) or `"sm"` (32px, cards and toolbars).
 * - Rest: subtle text. Hover: a light gray chip. Selected: default text in
 *   medium with a 2px accent underline that grows in. Disabled: soft text.
 * - Inside the Page Header pass `<Tabs.List divider={false}>`: the header's
 *   bottom border is the line.
 *
 * @example
 * <Tabs.Root defaultValue="files">
 *   <Tabs.List>
 *     <Tabs.Trigger value="exports">Exports</Tabs.Trigger>
 *     <Tabs.Trigger value="files">Files</Tabs.Trigger>
 *   </Tabs.List>
 *   <Tabs.Content value="exports">…</Tabs.Content>
 *   <Tabs.Content value="files">…</Tabs.Content>
 * </Tabs.Root>
 */
export const Tabs = { Root, List, Trigger, Content };

export { TABS_SIZES, TAB_SIZE_CONFIG } from './constants';
export type {
  TabsRootProps,
  TabsListProps,
  TabsTriggerProps,
  TabsContentProps,
  TabsSize,
} from './types';
export default Tabs;
