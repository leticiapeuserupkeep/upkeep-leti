import React, { createContext, forwardRef, useContext, useState } from 'react';
import { Item as ItemRoot, Root as GroupRoot } from './styled';
import type {
  SegmentedControlItemProps,
  SegmentedControlProps,
  SegmentedControlSize,
} from './types';

interface Ctx {
  size: SegmentedControlSize;
  fullWidth: boolean;
}
const SegmentedContext = createContext<Ctx>({ size: 'md', fullWidth: false });

/** One option: optional icon + label. Selected: white raised pill, medium text. */
const Item = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(
  ({ icon, children, ...props }, ref) => {
    const { size, fullWidth } = useContext(SegmentedContext);
    return (
      <ItemRoot ref={ref} $size={size} $fullWidth={fullWidth} {...props}>
        {icon}
        {children}
      </ItemRoot>
    );
  },
);
Item.displayName = 'SegmentedControl.Item';

const Root = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      size = 'md',
      fullWidth = false,
      value,
      defaultValue,
      onValueChange,
      ...props
    },
    ref,
  ) => {
    // Always controlled underneath: Radix clears the value when the selected
    // option is clicked again, and one option must stay on.
    const [inner, setInner] = useState(defaultValue ?? '');
    const current = value ?? inner;
    return (
      <SegmentedContext.Provider value={{ size, fullWidth }}>
        <GroupRoot
          ref={ref}
          type="single"
          $fullWidth={fullWidth}
          data-size={size}
          value={current}
          onValueChange={(next: string) => {
            if (!next) return;
            setInner(next);
            onValueChange?.(next);
          }}
          {...props}
        />
      </SegmentedContext.Provider>
    );
  },
);
Root.displayName = 'SegmentedControl.Root';

/**
 * SegmentedControl picks one of a few (2–5) options that change how the same
 * content is shown: List / Board, Day / Week / Month. Built on the headless
 * Radix ToggleGroup (single): arrows move, Space / Enter select.
 *
 * - `size`: sm 24px, md 32px ✦, lg 40px (same heights as Button).
 * - Gray track; the selected option is a white raised pill with medium text.
 *   Always one option on. Not blue: blue is for actions and chosen values.
 * - Use Tabs to switch between views with their own content, Radio for a
 *   form choice that needs a label each.
 *
 * @example
 * <SegmentedControl.Root defaultValue="list" aria-label="View">
 *   <SegmentedControl.Item value="list">List</SegmentedControl.Item>
 *   <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
 * </SegmentedControl.Root>
 */
export const SegmentedControl = { Root, Item };

export { SEGMENTED_CONTROL_SIZES, SEGMENT_SIZE_CONFIG } from './constants';
export type {
  SegmentedControlProps,
  SegmentedControlItemProps,
  SegmentedControlSize,
} from './types';
export default SegmentedControl;
