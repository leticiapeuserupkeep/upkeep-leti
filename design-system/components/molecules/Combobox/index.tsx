import React, {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode, Ref } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, Modifier } from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS as DndCSS } from '@dnd-kit/utilities';
import { IconDotGrid2x3 } from 'design-system/icons/outlined';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Popover as PopoverPrimitive } from 'radix-ui';
import { IconChevronDownSmall } from 'design-system/icons/outlined';
import { IconCheckmark2Small } from 'design-system/icons/outlined';
import { SearchField } from '../SearchField';
import { Badge } from '../../atoms/Badge';
import { Button } from '../../atoms/Button';
import { Dropdown } from '../Dropdown';
import { Checkbox } from '../../atoms/Checkbox';
import {
  FieldContext,
  FieldLeadingIcon,
  FieldShell,
  useFieldContext,
} from '../../utilities/FieldShell';
import { TruncationTooltip } from '../../utilities/TruncationTooltip';
import { ItemBody, ItemIcon, ItemRow, ItemTrailing } from '../Select/styled';
import { AddActionRow, OptionDescription, OptionLabel } from '../Select/parts';
import {
  CheckBox,
  CheckMark,
  Chevron,
  DragHandle,
  List,
  Option,
  Panel,
  ResultsActions,
  PanelHeader,
  ResultsBar,
  StatusRow,
  TextAction,
  TriggerPrefix,
  TriggerText,
  TriggerValue,
  density,
  SearchRow,
  FilterSlot,
} from './styled';
import type { ComboboxLabels, ComboboxOption, ComboboxProps } from './types';

const DEFAULT_LABELS: Required<ComboboxLabels> = {
  search: 'Search',
  noResults: 'No results',
  loading: 'Loading…',
  selectAll: 'Select all',
  clearSearch: 'Clear search',
  move: (label) => `Move ${label}`,
  clear: 'Clear',
  results: (n) => `${n} ${n === 1 ? 'result' : 'results'}`,
  selected: (n, total) => `${n} of ${total} selected`,
  allSelected: (total) => `All ${total} selected`,
  hidden: (n) => `+${n} not shown`,
};

const matches = (o: ComboboxOption, q: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return (
    o.label.toLowerCase().includes(needle) ||
    Boolean(o.description?.toLowerCase().includes(needle))
  );
};

/** Value of the "All" entry in the filter menu (radio values cannot be empty). */
const ALL_VALUE = '__all__';

/** The row only moves up and down, never sideways. */
const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

interface SortableRowState {
  ref: Ref<HTMLLIElement>;
  style: CSSProperties;
  dragging: boolean;
  handleProps: Record<string, unknown>;
}

/** Gives a row the drag state (render prop), so the row JSX stays in one place. */
const SortableRow = ({
  id,
  children,
}: {
  id: string;
  children: (state: SortableRowState) => ReactNode;
}) => {
  const sortable = useSortable({ id });
  return (
    <>
      {children({
        ref: sortable.setNodeRef,
        style: {
          transform: DndCSS.Translate.toString(sortable.transform),
          transition: sortable.transition,
          position: 'relative',
          zIndex: sortable.isDragging ? 1 : undefined,
          boxShadow: sortable.isDragging
            ? '0 4px 12px rgba(0, 0, 0, 0.12)'
            : undefined,
        },
        dragging: sortable.isDragging,
        handleProps: {
          ref: sortable.setActivatorNodeRef,
          ...sortable.attributes,
          ...sortable.listeners,
        },
      })}
    </>
  );
};

/**
 * Searchable picker, single or `multiple`. For long or remote lists (assets,
 * locations, people) where a plain Select is not enough. Brings the PM
 * picker patterns into the DS: search on top, "N results · M selected" with
 * Select all / Clear, checkboxes in multi mode, a check in single mode,
 * two-line options. The field shows the first choice and "+N".
 *
 * Keyboard: type to filter, ↑ ↓ Home End to move, Enter to pick, Escape to
 * close. The search box is the combobox; the list is a listbox
 * (aria-multiselectable in multi mode).
 *
 * Filters locally by label and description, or pass `onSearchChange` (and
 * `loading`) to search an API.
 */
export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(
  (props, ref) => {
    const {
      options,
      multiple = false,
      placeholder,
      size: sizeProp,
      invalid: invalidProp,
      disabled,
      required: requiredProp,
      id: idProp,
      leadingIcon,
      valuePrefix,
      onSearchChange,
      loading = false,
      renderTrigger,
      labels: labelsProp,
      'aria-label': ariaLabel,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
      defaultOpen = false,
      addAction,
      filter,
      side = 'bottom',
      anchorRef,
      panelWidth,
      onOpenChange,
      searchable = true,
    } = props;
    const multi = props.multiple ? props : null;
    const showSummary = multi?.showSummary ?? true;
    const reorderable = Boolean(multi?.reorderable);

    const labels = { ...DEFAULT_LABELS, ...labelsProp };
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'md';
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? field?.required ?? false;
    const id = idProp ?? field?.id;
    const describedBy = describedByProp ?? field?.describedBy;
    const rowDensity = density(size);

    // Value: always handled as an array inside.
    const toArray = (v: string | string[] | undefined) =>
      v === undefined || v === '' ? [] : Array.isArray(v) ? v : [v];
    const isControlled = props.value !== undefined;
    const [inner, setInner] = useState<string[]>(toArray(props.defaultValue));
    const selected = isControlled ? toArray(props.value) : inner;
    const commit = (next: string[]) => {
      if (!isControlled) setInner(next);
      if (props.multiple) props.onValueChange?.(next);
      else
        (props as { onValueChange?: (v: string) => void }).onValueChange?.(
          next[0] ?? '',
        );
    };

    const [open, setOpen] = useState(defaultOpen);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(-1);
    // The keyboard highlight shows only while navigating by keys; the mouse
    // has its own :hover, which clears itself on leaving.
    const [keyNav, setKeyNav] = useState(false);
    const listId = useId();
    const optionId = (i: number) => `${listId}-opt-${i}`;
    const listRef = useRef<HTMLUListElement>(null);
    const triggerTextRef = useRef<HTMLSpanElement>(null);

    const [innerCategory, setInnerCategory] = useState(
      filter?.defaultValue ?? '',
    );
    const category = filter?.value ?? innerCategory;
    const filterOptions = [
      { value: ALL_VALUE, label: filter?.allLabel ?? 'All' },
      ...(filter?.options ?? []),
    ];
    const filterLabel =
      filterOptions.find((o) => o.value === (category || ALL_VALUE))?.label ??
      '';
    const visible = useMemo(() => {
      const byCategory =
        filter && category
          ? options.filter((o) => o.category === category)
          : options;
      return onSearchChange
        ? byCategory
        : byCategory.filter((o) => matches(o, query));
    }, [options, query, onSearchChange, filter, category]);
    const enabledIdx = visible
      .map((o, i) => (o.disabled ? -1 : i))
      .filter((i) => i >= 0);

    // Highlight the first enabled result whenever the results change.
    useEffect(() => {
      setActive(enabledIdx.length ? enabledIdx[0] : -1);
      setKeyNav(Boolean(query));
    }, [query, open, visible.length, category]);

    useEffect(() => {
      if (active < 0) return;
      const el = listRef.current?.querySelector<HTMLElement>(
        `#${CSS.escape(optionId(active))}`,
      );
      el?.scrollIntoView?.({ block: 'nearest' });
    }, [active]);

    const changeQuery = (q: string) => {
      setQuery(q);
      onSearchChange?.(q);
    };

    const setOpenState = (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
      if (!next && query) changeQuery('');
    };

    const pick = (o: ComboboxOption) => {
      if (o.disabled) return;
      if (multiple) {
        commit(
          selected.includes(o.value)
            ? selected.filter((v) => v !== o.value)
            : [...selected, o.value],
        );
      } else {
        commit([o.value]);
        setOpen(false);
      }
    };

    const move = (dir: 1 | -1 | 'first' | 'last') => {
      if (!enabledIdx.length) return;
      if (dir === 'first') return setActive(enabledIdx[0]);
      if (dir === 'last') return setActive(enabledIdx[enabledIdx.length - 1]);
      const pos = enabledIdx.indexOf(active);
      const next =
        pos < 0 ? 0 : (pos + dir + enabledIdx.length) % enabledIdx.length;
      setActive(enabledIdx[next]);
    };

    const onSearchKeyDown = (e: KeyboardEvent<HTMLElement>) => {
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        setKeyNav(true);
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        move(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        move(-1);
      } else if (e.key === 'Home' && !query) {
        e.preventDefault();
        move('first');
      } else if (e.key === 'End' && !query) {
        e.preventDefault();
        move('last');
      } else if (e.key === 'Enter' || (!searchable && e.key === ' ')) {
        e.preventDefault();
        if (active >= 0 && visible[active]) pick(visible[active]);
      }
    };

    const enabledVisible = visible
      .filter((o) => !o.disabled)
      .map((o) => o.value);
    const allVisibleSelected =
      enabledVisible.length > 0 &&
      enabledVisible.every((v) => selected.includes(v));
    const someVisibleSelected = enabledVisible.some((v) =>
      selected.includes(v),
    );
    // Header checkbox: select every visible result, or deselect them when all are on.
    const toggleAllVisible = () =>
      commit(
        allVisibleSelected
          ? selected.filter((v) => !enabledVisible.includes(v))
          : Array.from(new Set([...selected, ...enabledVisible])),
      );

    // Header counter, by state: results, partial, all, nothing found. The
    // count is of the shown results; picks hidden by the search are told apart.
    const visibleSelected = visible.filter((o) =>
      selected.includes(o.value),
    ).length;
    const hiddenSelected = selected.length - visibleSelected;
    let counterText = labels.noResults;
    if (visible.length) {
      if (!visibleSelected) counterText = labels.results(visible.length);
      else if (visibleSelected === visible.length)
        counterText = labels.allSelected(visible.length);
      else counterText = labels.selected(visibleSelected, visible.length);
    }
    if (hiddenSelected > 0) {
      counterText = `${counterText} · ${labels.hidden(hiddenSelected)}`;
    }

    // Field text: first chosen label (in option order), then "+N".
    const chosen = options.filter((o) => selected.includes(o.value));
    const first = chosen[0];
    const extra = selected.length - 1;

    // Reordering needs the full list: not while searched or filtered.
    const canReorder = reorderable && !query && !(filter && category);
    const sensors = useSensors(
      useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      }),
    );
    const onDragEnd = ({ active: a, over }: DragEndEvent) => {
      if (!over || a.id === over.id) return;
      const values = visible.map((o) => o.value);
      const from = values.indexOf(String(a.id));
      const to = values.indexOf(String(over.id));
      if (from < 0 || to < 0) return;
      multi?.onReorder?.(arrayMove(values, from, to));
    };

    const renderOption = (
      o: ComboboxOption,
      i: number,
      drag?: SortableRowState,
    ) => {
      const isSelected = selected.includes(o.value);
      return (
        <Option
          key={o.value}
          ref={drag?.ref}
          style={drag?.style}
          id={optionId(i)}
          role="option"
          aria-selected={isSelected}
          aria-disabled={o.disabled || undefined}
          data-active={(keyNav && i === active) || undefined}
          $density={rowDensity}
          onMouseMove={() =>
            !o.disabled && (setKeyNav(false), active !== i && setActive(i))
          }
          // Keep focus in the search box.
          onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
          onClick={() => pick(o)}
          data-testid={testId ? `${testId}-option-${o.value}` : undefined}
        >
          {multiple ? (
            <CheckBox $checked={isSelected} aria-hidden>
              {isSelected ? <IconCheckmark2Small /> : null}
            </CheckBox>
          ) : null}
          <ItemBody>
            <ItemRow>
              {/* With checkboxes the row has no icon (one leading element). */}
              {o.icon && !multiple ? (
                <ItemIcon aria-hidden>{o.icon}</ItemIcon>
              ) : null}
              <OptionLabel>{o.label}</OptionLabel>
            </ItemRow>
            {o.description ? (
              <OptionDescription indent={Boolean(o.icon) && !multiple}>
                {o.description}
              </OptionDescription>
            ) : null}
          </ItemBody>
          {o.trailing ? <ItemTrailing>{o.trailing}</ItemTrailing> : null}
          {drag ? (
            <DragHandle
              type="button"
              aria-label={labels.move(o.label)}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              data-testid={testId ? `${testId}-handle-${o.value}` : undefined}
              {...drag.handleProps}
            >
              <IconDotGrid2x3 aria-hidden />
            </DragHandle>
          ) : null}
          {!multiple && isSelected ? (
            <CheckMark aria-hidden>
              <IconCheckmark2Small />
            </CheckMark>
          ) : null}
        </Option>
      );
    };

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpenState}>
        {anchorRef ? <PopoverPrimitive.Anchor virtualRef={anchorRef} /> : null}
        <PopoverPrimitive.Trigger asChild disabled={disabled}>
          {renderTrigger ? (
            renderTrigger({ labels: chosen.map((o) => o.label), open })
          ) : (
            <FieldShell
              as="button"
              ref={ref}
              type="button"
              id={id}
              $size={size}
              $hasTrailing={false}
              disabled={disabled}
              data-disabled={disabled || undefined}
              data-invalid={invalid || undefined}
              aria-haspopup="listbox"
              // Focus moves to the search box; the field stays in its rest look.
              data-open-ring="off"
              aria-invalid={invalid || undefined}
              aria-required={required || undefined}
              aria-label={ariaLabel}
              aria-describedby={describedBy}
              data-testid={testId}
              className={className}
              style={style}
            >
              {leadingIcon || first?.icon ? (
                <FieldLeadingIcon $size={size} aria-hidden>
                  {leadingIcon ?? first?.icon}
                </FieldLeadingIcon>
              ) : null}
              <TriggerValue>
                {valuePrefix ? (
                  <TriggerPrefix>{valuePrefix}</TriggerPrefix>
                ) : null}
                <TruncationTooltip
                  content={chosen.map((o) => o.label).join(', ')}
                  textRef={triggerTextRef}
                >
                  <TriggerText ref={triggerTextRef} $placeholder={!first}>
                    {first ? first.label : placeholder}
                  </TriggerText>
                </TruncationTooltip>
                {multiple && extra > 0 ? (
                  <Badge size="xs" intent="neutral" variant="soft">
                    +{extra}
                  </Badge>
                ) : null}
              </TriggerValue>
              <Chevron $size={size} aria-hidden>
                <IconChevronDownSmall />
              </Chevron>
            </FieldShell>
          )}
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <Panel
            side={side}
            data-filter={filter ? '' : undefined}
            style={
              panelWidth !== undefined
                ? {
                    width: panelWidth,
                    minWidth: panelWidth,
                    maxWidth: panelWidth,
                  }
                : undefined
            }
            align="start"
            sideOffset={4}
            data-testid={testId ? `${testId}-panel` : undefined}
            onOpenAutoFocus={(e: Event) => {
              // Focus the search box (or the list without one), not the first button.
              e.preventDefault();
              const root = e.currentTarget as HTMLElement;
              (root.querySelector('input') ?? listRef.current)?.focus();
            }}
          >
            {searchable || (multiple && showSummary) ? (
              <PanelHeader $filled={multiple && showSummary}>
                {/* The search box is not the Field's control: no id/error from it. */}
                {searchable ? (
                  <FieldContext.Provider value={null}>
                    <SearchRow>
                      <SearchField
                        size="md" // the search box is always md
                        role="combobox"
                        aria-label={labels.search}
                        aria-expanded
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={
                          active >= 0 ? optionId(active) : undefined
                        }
                        placeholder={labels.search}
                        clearLabel={labels.clearSearch}
                        value={query}
                        onValueChange={changeQuery}
                        onKeyDown={onSearchKeyDown}
                        data-testid={testId ? `${testId}-search` : undefined}
                      />
                      {filter ? (
                        <FilterSlot>
                          <Dropdown.Root>
                            <Dropdown.Trigger>
                              <Button
                                variant="outline"
                                intent="neutral"
                                size="md"
                                trailingIcon={<IconChevronDownSmall />}
                                aria-label={filter.label}
                                data-testid={
                                  testId ? `${testId}-filter` : undefined
                                }
                              >
                                {filterLabel}
                              </Button>
                            </Dropdown.Trigger>
                            <Dropdown.Content align="end" minWidth={160}>
                              <Dropdown.RadioGroup
                                value={category || ALL_VALUE}
                                onValueChange={(v: string) => {
                                  const next = v === ALL_VALUE ? '' : v;
                                  setInnerCategory(next);
                                  filter.onValueChange?.(next);
                                }}
                              >
                                {filterOptions.map((o) => (
                                  <Dropdown.RadioItem
                                    key={o.value}
                                    value={o.value}
                                  >
                                    {o.label}
                                  </Dropdown.RadioItem>
                                ))}
                              </Dropdown.RadioGroup>
                            </Dropdown.Content>
                          </Dropdown.Root>
                        </FilterSlot>
                      ) : null}
                    </SearchRow>
                  </FieldContext.Provider>
                ) : null}
                {multiple && showSummary ? (
                  <ResultsBar
                    data-testid={testId ? `${testId}-results` : undefined}
                  >
                    <Checkbox
                      size="md"
                      checked={
                        allVisibleSelected
                          ? true
                          : someVisibleSelected
                          ? 'indeterminate'
                          : false
                      }
                      disabled={!enabledIdx.length}
                      onCheckedChange={toggleAllVisible}
                      aria-label={labels.selectAll}
                      data-testid={testId ? `${testId}-select-all` : undefined}
                    />
                    <span>{counterText}</span>
                    <ResultsActions>
                      <TextAction
                        type="button"
                        onClick={() => commit([])}
                        disabled={!selected.length}
                        data-testid={testId ? `${testId}-clear` : undefined}
                      >
                        {labels.clear}
                      </TextAction>
                    </ResultsActions>
                  </ResultsBar>
                ) : null}
              </PanelHeader>
            ) : null}
            <List
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={ariaLabel ?? placeholder}
              aria-multiselectable={multiple || undefined}
              // Without a search box the list takes the focus and the keys.
              tabIndex={searchable ? undefined : 0}
              onKeyDown={searchable ? undefined : onSearchKeyDown}
              aria-activedescendant={
                !searchable && active >= 0 ? optionId(active) : undefined
              }
            >
              {canReorder ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  modifiers={[verticalOnly]}
                  onDragEnd={onDragEnd}
                >
                  <SortableContext
                    items={visible.map((o) => o.value)}
                    strategy={verticalListSortingStrategy}
                  >
                    {visible.map((o, i) => (
                      <SortableRow key={o.value} id={o.value}>
                        {(drag) => renderOption(o, i, drag)}
                      </SortableRow>
                    ))}
                  </SortableContext>
                </DndContext>
              ) : (
                visible.map((o, i) => renderOption(o, i))
              )}
              {loading ? (
                <StatusRow aria-live="polite">{labels.loading}</StatusRow>
              ) : null}
              {!loading && !visible.length ? (
                <StatusRow aria-live="polite">{labels.noResults}</StatusRow>
              ) : null}
            </List>
            {addAction ? (
              <AddActionRow
                action={addAction}
                onAdd={() => {
                  setOpen(false);
                  addAction.onClick();
                }}
                data-testid={testId ? `${testId}-add` : undefined}
              />
            ) : null}
          </Panel>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);

Combobox.displayName = 'Combobox';

export default Combobox;
