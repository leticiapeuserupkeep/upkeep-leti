import React, { type ReactNode } from 'react';

export type DropdownPanelSlots = {
  reserveLeading: boolean;
  reserveTrailing: boolean;
};

const CHILD_CONTAINERS = new Set([
  'Dropdown.Sub',
  'Dropdown.Group',
  'Dropdown.RadioGroup',
]);

const visit = (
  node: ReactNode,
  slots: DropdownPanelSlots,
): DropdownPanelSlots => {
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return;

    const type = child.type as { displayName?: string };
    const name = type.displayName ?? '';

    if (name === 'Dropdown.Item') {
      const props = child.props as {
        leadingIcon?: ReactNode;
        trailing?: ReactNode;
        shortcut?: ReactNode;
      };
      if (props.leadingIcon) slots.reserveLeading = true;
      if (props.trailing || props.shortcut) slots.reserveTrailing = true;
      return;
    }

    if (name === 'Dropdown.SubTrigger') {
      slots.reserveTrailing = true;
      const props = child.props as { leadingIcon?: ReactNode };
      if (props.leadingIcon) slots.reserveLeading = true;
      return;
    }

    if (name === 'Dropdown.CheckboxItem' || name === 'Dropdown.RadioItem') {
      slots.reserveLeading = true;
      return;
    }

    const nested = (child.props as { children?: ReactNode } | undefined)
      ?.children;
    if (CHILD_CONTAINERS.has(name)) {
      visit(nested, slots);
      return;
    }

    if (nested) {
      visit(nested, slots);
    }
  });

  return slots;
};

/** Derives leading / trailing column reservation for one menu panel. */
export const scanDropdownPanel = (children: ReactNode): DropdownPanelSlots =>
  visit(children, { reserveLeading: false, reserveTrailing: false });
