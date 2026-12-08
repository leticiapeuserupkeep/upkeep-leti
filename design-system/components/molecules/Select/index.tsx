import React, { forwardRef, useState } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Select as SelectPrimitive } from 'radix-ui';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import {
  FieldLeadingIcon,
  FieldShell,
  useFieldContext,
} from '../../utilities/FieldShell';
import { Combobox } from '../Combobox';
import { AddActionRow, OptionDescription, OptionLabel } from './parts';
import {
  Chevron,
  Content,
  GroupLabel,
  Item,
  ItemBody,
  ItemIcon,
  ItemRow,
  ItemTrailing,
  Separator,
  TriggerValue,
  Viewport,
  itemDensity,
} from './styled';
import type { SelectOption, SelectOptionGroup, SelectProps } from './types';

const isGroup = (o: SelectOption | SelectOptionGroup): o is SelectOptionGroup =>
  'options' in o;

/** Past this many options the list gets a search box (DS rule). */
export const SELECT_SEARCH_THRESHOLD = 10;

export { OptionDescription, OptionLabel };

const Label = OptionLabel;

/**
 * Pick one option from a list. Matches the Figma Web Kit "dropdown": the
 * shared field box (FieldShell) as the trigger, with a chevron, and a
 * floating list styled as the Context Menu (shadow-5).
 *
 * Behavior (keyboard, typeahead, screen readers, positioning, the hidden
 * native select for forms) comes from the headless Radix Select primitive;
 * every pixel is DS tokens.
 *
 * Inside a `Field`, it takes the label, id, error, size and description from
 * it. Outside one, pass `aria-label`.
 *
 * More than 10 options (SELECT_SEARCH_THRESHOLD): the list gets a search box
 * on top (it renders the single-choice Combobox, same field and options).
 * `searchable` forces it on or off. Grouped options keep the plain list.
 *
 * @example
 * <Field label="Priority" error={errors.priority}>
 *   <Select
 *     placeholder="Choose a priority"
 *     options={[{ value: 'low', label: 'Low' }, { value: 'high', label: 'High' }]}
 *     value={priority}
 *     onValueChange={setPriority}
 *   />
 * </Field>
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder,
      size: sizeProp,
      invalid: invalidProp,
      disabled,
      required: requiredProp,
      name,
      id: idProp,
      leadingIcon,
      'aria-label': ariaLabel,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
      open,
      defaultOpen,
      onOpenChange,
      addAction,
      searchable = 'auto',
      searchLabels,
    },
    ref,
  ) => {
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'md';
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? field?.required ?? false;
    const id = idProp ?? field?.id;
    const describedBy = describedByProp ?? field?.describedBy;
    const density = itemDensity(size);

    // Value for the hidden form input when the search list is used.
    const [picked, setPicked] = useState(defaultValue ?? '');
    // Open state is kept here so the "Add" row can close the list.
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const hasGroups = options.some(isGroup);
    const withSearch =
      searchable === 'auto'
        ? !hasGroups && options.length > SELECT_SEARCH_THRESHOLD
        : searchable && !hasGroups;

    if (withSearch) {
      return (
        <>
          <Combobox
            ref={ref}
            options={options as SelectOption[]}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(v: string) => {
              setPicked(v);
              onValueChange?.(v);
            }}
            placeholder={placeholder}
            size={size}
            invalid={invalid}
            disabled={disabled}
            required={required}
            id={id}
            leadingIcon={leadingIcon}
            labels={searchLabels}
            aria-label={ariaLabel}
            aria-describedby={describedBy}
            data-testid={testId}
            className={className}
            style={style}
            defaultOpen={open ?? defaultOpen}
            addAction={addAction}
          />
          {/* Combobox has no native select: keep the value in forms. */}
          {name ? (
            <input type="hidden" name={name} value={value ?? picked} />
          ) : null}
        </>
      );
    }

    const renderOption = (o: SelectOption) => (
      <Item
        key={o.value}
        value={o.value}
        disabled={o.disabled}
        textValue={o.label}
        $density={density}
        data-testid={testId ? `${testId}-option-${o.value}` : undefined}
      >
        <ItemBody>
          {/* ItemText is what the field shows once chosen: icon + label only. */}
          <SelectPrimitive.ItemText asChild>
            <ItemRow>
              {o.icon ? <ItemIcon aria-hidden>{o.icon}</ItemIcon> : null}
              <Label>{o.label}</Label>
            </ItemRow>
          </SelectPrimitive.ItemText>
          {o.description ? (
            <OptionDescription indent={Boolean(o.icon)}>
              {o.description}
            </OptionDescription>
          ) : null}
        </ItemBody>
        {o.trailing ? <ItemTrailing>{o.trailing}</ItemTrailing> : null}
      </Item>
    );

    return (
      <SelectPrimitive.Root
        // Radix treats "" as "no value"; keep the placeholder in that case.
        value={value === '' ? undefined : value}
        defaultValue={defaultValue === '' ? undefined : defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        required={required}
        name={name}
        open={open ?? openState}
        onOpenChange={(next) => {
          setOpenState(next);
          onOpenChange?.(next);
        }}
      >
        <SelectPrimitive.Trigger asChild>
          <FieldShell
            as="button"
            ref={ref}
            type="button"
            id={id}
            $size={size}
            $hasTrailing={false}
            data-invalid={invalid || undefined}
            aria-invalid={invalid || undefined}
            aria-label={ariaLabel}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            data-testid={testId}
            className={className}
            style={style}
          >
            {leadingIcon ? (
              <FieldLeadingIcon $size={size} aria-hidden>
                {leadingIcon}
              </FieldLeadingIcon>
            ) : null}
            <TriggerValue>
              <SelectPrimitive.Value placeholder={placeholder} />
            </TriggerValue>
            <Chevron $size={size} aria-hidden>
              <IconChevronDownSmall />
            </Chevron>
          </FieldShell>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <Content
            position="popper"
            sideOffset={4}
            $density={density}
            data-testid={testId ? `${testId}-list` : undefined}
          >
            <Viewport>
              {options.map((o, i) =>
                isGroup(o) ? (
                  <SelectPrimitive.Group key={o.label}>
                    {i > 0 ? <Separator /> : null}
                    <GroupLabel>{o.label}</GroupLabel>
                    {o.options.map(renderOption)}
                  </SelectPrimitive.Group>
                ) : (
                  renderOption(o)
                ),
              )}
            </Viewport>
            {addAction ? (
              <AddActionRow
                action={addAction}
                onAdd={() => {
                  setOpenState(false);
                  onOpenChange?.(false);
                  addAction.onClick();
                }}
                data-testid={testId ? `${testId}-add` : undefined}
              />
            ) : null}
          </Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  },
);

Select.displayName = 'Select';

export default Select;
