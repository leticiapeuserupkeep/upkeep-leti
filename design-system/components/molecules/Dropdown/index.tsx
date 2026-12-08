import React, {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import { IconCheckmark1Small } from 'design-system/icons/outlined';
import { IconChevronRightSmall } from 'design-system/icons/outlined';
import { ItemTrailing } from '../Select/styled';
import { scanDropdownPanel } from './panelSlots';
import type { DropdownPanelSlots } from './panelSlots';
import {
  CheckBox,
  CheckboxItem as CheckboxItemRoot,
  Content as ContentRoot,
  Item as ItemRoot,
  ItemDescription,
  ItemIcon,
  ItemIconPlaceholder,
  ItemText,
  ItemTrailingPlaceholder,
  Label,
  RadioDot,
  RadioItem as RadioItemRoot,
  Separator,
  Shortcut,
  SubChevron,
  SubContent as SubContentRoot,
  SubTrigger as SubTriggerRoot,
} from './styled';
import type {
  DropdownCheckboxItemProps,
  DropdownContentProps,
  DropdownItemProps,
  DropdownRadioItemProps,
  DropdownSize,
  DropdownSubContentProps,
  DropdownSubTriggerProps,
  DropdownTriggerProps,
} from './types';

const SizeContext = createContext<DropdownSize>('md');

const defaultPanelSlots: DropdownPanelSlots = {
  reserveLeading: false,
  reserveTrailing: false,
};

const PanelSlotContext = createContext<DropdownPanelSlots>(defaultPanelSlots);

const PanelSlotProvider = ({
  children,
  panelChildren,
}: {
  children: ReactNode;
  panelChildren: ReactNode;
}) => {
  const slots = useMemo(
    () => scanDropdownPanel(panelChildren),
    [panelChildren],
  );
  return (
    <PanelSlotContext.Provider value={slots}>
      {children}
    </PanelSlotContext.Provider>
  );
};

/** Label, optional second line, optional shortcut. */
const ItemBody = ({
  children,
  description,
  shortcut,
}: {
  children: ReactNode;
  description?: ReactNode;
  shortcut?: ReactNode;
}) => (
  <>
    <ItemText>
      <span data-item-label="">{children}</span>
      {description ? (
        <ItemDescription data-item-description="">
          {description}
        </ItemDescription>
      ) : null}
    </ItemText>
    {shortcut ? <Shortcut aria-hidden>{shortcut}</Shortcut> : null}
  </>
);

/** Wraps the child (a DS Button or IconButton) without adding a button. */
const Trigger = forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ asChild = true, ...props }, ref) => (
    <MenuPrimitive.Trigger ref={ref} asChild={asChild} {...props} />
  ),
);
Trigger.displayName = 'Dropdown.Trigger';

/**
 * The menu panel, in a portal (inside the app's Radix Themes root when there
 * is one, so screens still on Themes keep their variables).
 */
const Content = forwardRef<HTMLDivElement, DropdownContentProps>(
  (
    {
      size = 'md',
      minWidth = 180,
      sideOffset = 4,
      align = 'start',
      collisionPadding = 8,
      children,
      ...props
    },
    ref,
  ) => {
    const panelSlots = useMemo(() => scanDropdownPanel(children), [children]);
    const container =
      typeof document === 'undefined'
        ? undefined
        : document.querySelector<HTMLElement>('.radix-themes') ?? undefined;
    return (
      <MenuPrimitive.Portal container={container}>
        <ContentRoot
          ref={ref}
          $minWidth={typeof minWidth === 'number' ? `${minWidth}px` : minWidth}
          sideOffset={sideOffset}
          align={align}
          collisionPadding={collisionPadding}
          data-size={size}
          data-panel-reserve-leading={panelSlots.reserveLeading}
          data-panel-reserve-trailing={panelSlots.reserveTrailing}
          {...props}
        >
          <SizeContext.Provider value={size}>
            <PanelSlotProvider panelChildren={children}>
              {children}
            </PanelSlotProvider>
          </SizeContext.Provider>
        </ContentRoot>
      </MenuPrimitive.Portal>
    );
  },
);
Content.displayName = 'Dropdown.Content';

/** An action. `variant="destructive"` for delete-type actions. */
const Item = forwardRef<HTMLDivElement, DropdownItemProps>(
  (
    {
      variant = 'default',
      leadingIcon,
      description,
      shortcut,
      trailing,
      children,
      ...props
    },
    ref,
  ) => {
    const size = useContext(SizeContext);
    const { reserveLeading, reserveTrailing } = useContext(PanelSlotContext);
    return (
      <ItemRoot ref={ref} $size={size} $variant={variant} {...props}>
        {leadingIcon ? (
          <ItemIcon data-item-icon="" aria-hidden>
            {leadingIcon}
          </ItemIcon>
        ) : reserveLeading ? (
          <ItemIconPlaceholder data-item-icon-placeholder="" aria-hidden />
        ) : null}
        <ItemBody description={description} shortcut={shortcut}>
          {children}
        </ItemBody>
        {trailing ? (
          <ItemTrailing>{trailing}</ItemTrailing>
        ) : reserveTrailing && !shortcut ? (
          <ItemTrailingPlaceholder
            data-item-trailing-placeholder=""
            aria-hidden
          />
        ) : null}
      </ItemRoot>
    );
  },
);
Item.displayName = 'Dropdown.Item';

/** An on/off option with a checkbox. The menu stays open when toggled with `onSelect={e => e.preventDefault()}`. */
const CheckboxItem = forwardRef<HTMLDivElement, DropdownCheckboxItemProps>(
  ({ description, shortcut, children, ...props }, ref) => {
    const size = useContext(SizeContext);
    return (
      <CheckboxItemRoot ref={ref} $size={size} {...props}>
        <CheckBox aria-hidden>
          <MenuPrimitive.ItemIndicator>
            <IconCheckmark1Small />
          </MenuPrimitive.ItemIndicator>
        </CheckBox>
        <ItemBody description={description} shortcut={shortcut}>
          {children}
        </ItemBody>
      </CheckboxItemRoot>
    );
  },
);
CheckboxItem.displayName = 'Dropdown.CheckboxItem';

/** One choice inside `Dropdown.RadioGroup`, with a radio dot. */
const RadioItem = forwardRef<HTMLDivElement, DropdownRadioItemProps>(
  ({ description, shortcut, children, ...props }, ref) => {
    const size = useContext(SizeContext);
    return (
      <RadioItemRoot ref={ref} $size={size} {...props}>
        <RadioDot aria-hidden />
        <ItemBody description={description} shortcut={shortcut}>
          {children}
        </ItemBody>
      </RadioItemRoot>
    );
  },
);
RadioItem.displayName = 'Dropdown.RadioItem';

/** Opens a submenu; shows a chevron at the right. */
const SubTrigger = forwardRef<HTMLDivElement, DropdownSubTriggerProps>(
  ({ leadingIcon, children, ...props }, ref) => {
    const size = useContext(SizeContext);
    const { reserveLeading } = useContext(PanelSlotContext);
    return (
      <SubTriggerRoot ref={ref} $size={size} {...props}>
        {leadingIcon ? (
          <ItemIcon data-item-icon="" aria-hidden>
            {leadingIcon}
          </ItemIcon>
        ) : reserveLeading ? (
          <ItemIconPlaceholder data-item-icon-placeholder="" aria-hidden />
        ) : null}
        <ItemBody>{children}</ItemBody>
        <SubChevron aria-hidden>
          <IconChevronRightSmall />
        </SubChevron>
      </SubTriggerRoot>
    );
  },
);
SubTrigger.displayName = 'Dropdown.SubTrigger';

const SubContent = forwardRef<HTMLDivElement, DropdownSubContentProps>(
  ({ sideOffset = 8, alignOffset = -12, children, ...props }, ref) => {
    const size = useContext(SizeContext);
    const panelSlots = useMemo(() => scanDropdownPanel(children), [children]);
    return (
      <MenuPrimitive.Portal>
        <SubContentRoot
          ref={ref}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          data-panel-reserve-leading={panelSlots.reserveLeading}
          data-panel-reserve-trailing={panelSlots.reserveTrailing}
          {...props}
        >
          <SizeContext.Provider value={size}>
            <PanelSlotProvider panelChildren={children}>
              {children}
            </PanelSlotProvider>
          </SizeContext.Provider>
        </SubContentRoot>
      </MenuPrimitive.Portal>
    );
  },
);
SubContent.displayName = 'Dropdown.SubContent';

/**
 * A menu of actions or choices that opens from a button (the "···" menu,
 * Export, Insert). Headless Radix DropdownMenu styled from the Web Kit
 * (Figma: Menu › _item-menu, _group-menu, Context Menu).
 *
 * - Rows 32px (`size="md"`) or 24px (`"sm"`): label, optional icon, second
 *   line (`description`) and shortcut. Hover: subtle gray. Pressed: soft gray.
 *   Chosen (radio / checkbox): soft gray with medium text; marks are accent blue.
 * - One panel, one row typology: if any row has a leading icon or a trailing
 *   tag / chevron, every row in that panel reserves the same slots so labels
 *   align (only the icon or tag content changes, e.g. status dot color).
 * - `variant="destructive"` for delete-type actions, after a separator.
 * - Group with `Dropdown.Label` and `Dropdown.Separator`; submenus with
 *   `Dropdown.Sub` › `SubTrigger` + `SubContent` (short plain lists — no search
 *   or checkbox inside the submenu; optional `trailing` on `Item` for a Badge).
 * - Opens with the floating motion; keyboard: arrows, Enter, Escape, type to jump.
 * - For picking one value for a field use Select; for long lists, Combobox.
 *
 * @example
 * <Dropdown.Root>
 *   <Dropdown.Trigger><IconButton aria-label="More actions" icon={<IconDotGrid1x3Horizontal />} /></Dropdown.Trigger>
 *   <Dropdown.Content align="end">
 *     <Dropdown.Item leadingIcon={<IconPencil />} onSelect={edit}>Edit</Dropdown.Item>
 *     <Dropdown.Separator />
 *     <Dropdown.Item variant="destructive" leadingIcon={<IconTrashCan />} onSelect={remove}>Delete</Dropdown.Item>
 *   </Dropdown.Content>
 * </Dropdown.Root>
 */
export const Dropdown = {
  Root: MenuPrimitive.Root,
  Trigger,
  Content,
  Item,
  CheckboxItem,
  RadioGroup: MenuPrimitive.RadioGroup,
  RadioItem,
  Group: MenuPrimitive.Group,
  Label,
  Separator,
  Sub: MenuPrimitive.Sub,
  SubTrigger,
  SubContent,
};

export { DROPDOWN_ITEM_ICON_SIZE, DROPDOWN_ITEM_SIZE } from './constants';
export type * from './types';
export default Dropdown;
