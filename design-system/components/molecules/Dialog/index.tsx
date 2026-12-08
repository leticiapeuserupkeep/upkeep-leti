import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  useLayoutEffect,
  useCallback,
  useMemo,
  useState,
} from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { DRAWER_WIDTH } from './constants';
// eslint-disable-next-line import/no-extraneous-dependencies
import {
  AlertDialog as AlertPrimitive,
  Dialog as DialogPrimitive,
  VisuallyHidden,
} from 'radix-ui';
import { IconCrossSmall } from 'design-system/icons/outlined';
import { IconCheckmark1Medium } from 'design-system/icons/outlined';
import { IconBell } from 'design-system/icons/outlined';
import { IconButton } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import type { DialogStatus } from './constants';
import {
  Body as BodyRoot,
  CloseSlot,
  Footer as FooterRoot,
  FooterStart,
  Header as HeaderRoot,
  HeaderText,
  Overlay,
  Panel,
  ResizeHandle,
  StatusIcon,
} from './styled';
import type {
  DialogBodyProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogRootProps,
} from './types';

type Kind = 'dialog' | 'alertdialog';

/** Which Radix primitive family the parts render: Dialog or AlertDialog. */
const KindContext = createContext<Kind>('dialog');

interface ContentContextValue {
  subtitleId: string;
  descriptionId: string;
  setHasSubtitle: (has: boolean) => void;
  setHasDescription: (has: boolean) => void;
}

const ContentContext = createContext<ContentContextValue>({
  subtitleId: '',
  descriptionId: '',
  setHasSubtitle: () => {},
  setHasDescription: () => {},
});

const primitives = (kind: Kind) =>
  kind === 'alertdialog'
    ? {
        Root: AlertPrimitive.Root,
        Trigger: AlertPrimitive.Trigger,
        Portal: AlertPrimitive.Portal,
        Overlay: AlertPrimitive.Overlay,
        Content: AlertPrimitive.Content,
        Title: AlertPrimitive.Title,
        Description: AlertPrimitive.Description,
        Close: AlertPrimitive.Cancel,
      }
    : {
        Root: DialogPrimitive.Root,
        Trigger: DialogPrimitive.Trigger,
        Portal: DialogPrimitive.Portal,
        Overlay: DialogPrimitive.Overlay,
        Content: DialogPrimitive.Content,
        Title: DialogPrimitive.Title,
        Description: DialogPrimitive.Description,
        Close: DialogPrimitive.Close,
      };

// 24px line height (not 28): title and subtitle read as one block.
const TITLE_FONT = {
  fontSize: 'var(--text-font-size-md)',
  lineHeight: 'var(--text-line-height-md)',
};

/**
 * A bare "!" in the central-icons style (1.5 stroke, round caps). The set
 * only ships it inside a circle or triangle.
 */
const IconExclamation = () => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 4.75V13.75"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="12" cy="18.5" r="1.5" fill="currentColor" />
  </svg>
);

/** Success uses the brand (accent) colour; no circle around the glyphs. */
const STATUS_ICON: Record<DialogStatus, ReactNode> = {
  success: <IconCheckmark1Medium aria-hidden />,
  warning: <IconBell aria-hidden />,
  danger: <IconExclamation />,
};

/** Open state and role. Controlled (`open` + `onOpenChange`) or not. */
const Root = ({ role = 'dialog', children, ...props }: DialogRootProps) => {
  const P = primitives(role);
  return (
    <KindContext.Provider value={role}>
      <P.Root {...props}>{children}</P.Root>
    </KindContext.Provider>
  );
};

type TriggerProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>;

/** Opens the dialog. Use `asChild` with a DS Button. */
const Trigger = forwardRef<HTMLButtonElement, TriggerProps>((props, ref) => {
  const P = primitives(useContext(KindContext));
  return <P.Trigger ref={ref} {...props} />;
});
Trigger.displayName = 'Dialog.Trigger';

type CloseProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Close>;

/** Closes the dialog. Use `asChild` with the Cancel button. */
const Close = forwardRef<HTMLButtonElement, CloseProps>((props, ref) => {
  const P = primitives(useContext(KindContext));
  return <P.Close ref={ref} {...props} />;
});
Close.displayName = 'Dialog.Close';

/**
 * The panel, in a portal over a scrim. Header and footer stay fixed and the
 * body scrolls when the content is taller than the window.
 */
const Content = forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      size = 'md',
      side = 'center',
      resizable = true,
      preventOutsideClose = false,
      'aria-label': ariaLabel,
      'data-testid': testId,
      className,
      style,
      children,
    },
    ref,
  ) => {
    const kind = useContext(KindContext);
    const P = primitives(kind);
    const subtitleId = useId();
    const descriptionId = useId();
    const [hasSubtitle, setHasSubtitle] = useState(false);
    const [hasDescription, setHasDescription] = useState(false);
    const context = useMemo(
      () => ({ subtitleId, descriptionId, setHasSubtitle, setHasDescription }),
      [subtitleId, descriptionId],
    );
    const describedBy =
      [hasSubtitle && subtitleId, hasDescription && descriptionId]
        .filter(Boolean)
        .join(' ') || undefined;

    const [width, setWidth] = useState<number | null>(null);
    const [dragging, setDragging] = useState(false);
    const canResize = side !== 'center' && resizable;
    const clamp = useCallback((w: number) => {
      const max = Math.min(960, window.innerWidth - 48);
      return Math.round(Math.max(360, Math.min(max, w)));
    }, []);
    const startWidth = (panel: HTMLElement | null) =>
      width ??
      panel?.getBoundingClientRect().width ??
      parseInt(DRAWER_WIDTH[size], 10);
    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      const panel = e.currentTarget.parentElement;
      const x0 = e.clientX;
      const w0 = startWidth(panel);
      const sign = side === 'right' ? -1 : 1;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      const move = (ev: PointerEvent) =>
        setWidth(clamp(w0 + sign * (ev.clientX - x0)));
      const up = () => {
        setDragging(false);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    };
    const onHandleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const grow = side === 'right' ? 'ArrowLeft' : 'ArrowRight';
      const shrink = side === 'right' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key !== grow && e.key !== shrink) return;
      e.preventDefault();
      const w0 = startWidth(e.currentTarget.parentElement);
      setWidth(clamp(w0 + (e.key === grow ? 24 : -24)));
    };

    const blockOutside =
      kind === 'dialog' && preventOutsideClose
        ? { onInteractOutside: (e: Event) => e.preventDefault() }
        : {};

    // Portal into the app's Radix Themes root when there is one: screens being
    // migrated still lay out dialog content with Themes' Flex/Box, whose
    // spacing variables only exist inside `.radix-themes`. Falls back to body.
    const container =
      typeof document === 'undefined'
        ? undefined
        : document.querySelector<HTMLElement>('.radix-themes') ?? undefined;

    return (
      <P.Portal container={container}>
        <P.Overlay asChild>
          <Overlay
            $side={side}
            data-testid={testId ? `${testId}-overlay` : undefined}
          >
            <P.Content
              asChild
              ref={ref}
              // Explicit: the subtitle and the body description, when present.
              aria-describedby={describedBy}
              {...blockOutside}
            >
              <Panel
                $size={size}
                $side={side}
                data-side={side}
                className={className}
                style={width ? { ...style, maxWidth: width } : style}
                data-testid={testId}
                data-size={size}
              >
                {canResize && (
                  <ResizeHandle
                    $side={side as 'left' | 'right'}
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize"
                    tabIndex={0}
                    data-dragging={dragging || undefined}
                    data-testid={testId ? `${testId}-resize` : undefined}
                    onPointerDown={onPointerDown}
                    onKeyDown={onHandleKey}
                    onDoubleClick={() => setWidth(null)}
                  />
                )}
                {ariaLabel && (
                  <VisuallyHidden.Root asChild>
                    <P.Title>{ariaLabel}</P.Title>
                  </VisuallyHidden.Root>
                )}
                <ContentContext.Provider value={context}>
                  {children}
                </ContentContext.Provider>
              </Panel>
            </P.Content>
          </Overlay>
        </P.Overlay>
      </P.Portal>
    );
  },
);
Content.displayName = 'Dialog.Content';

/** Title (the dialog's name), optional subtitle, close button. */
const Header = ({
  title,
  subtitle,
  status,
  closeButton,
  closeLabel = 'Close',
  'data-testid': testId,
}: DialogHeaderProps) => {
  const kind = useContext(KindContext);
  const P = primitives(kind);
  const { subtitleId, setHasSubtitle } = useContext(ContentContext);
  const hasSubtitle = subtitle != null && subtitle !== false && subtitle !== '';

  useLayoutEffect(() => {
    setHasSubtitle(hasSubtitle);
    return () => setHasSubtitle(false);
  }, [hasSubtitle, setHasSubtitle]);

  const close = (closeButton ?? kind !== 'alertdialog') && (
    <CloseSlot>
      <P.Close asChild>
        <IconButton
          variant="outline"
          intent="neutral"
          size="md"
          aria-label={closeLabel}
          icon={<IconCrossSmall />}
          // No tooltip: dialogs focus the X when they open, and a tooltip
          // popping up on open is noise. The X is understood; aria-label stays.
          tooltip={false}
          data-testid={testId ? `${testId}-close` : undefined}
        />
      </P.Close>
    </CloseSlot>
  );

  return (
    <HeaderRoot
      $closeSize={close ? 'var(--control-height-md)' : undefined}
      data-testid={testId}
    >
      {status && (
        <StatusIcon $status={status} data-status={status}>
          {STATUS_ICON[status]}
        </StatusIcon>
      )}
      <HeaderText>
        <P.Title asChild>
          {/* 18/24 bold: between Body 1 (16) and Title 3 (20); no token yet. */}
          <Text as="h2" variant="title3" style={TITLE_FONT}>
            {title}
          </Text>
        </P.Title>
        {hasSubtitle && (
          <Text as="p" variant="body2" color="subtle" id={subtitleId}>
            {subtitle}
          </Text>
        )}
      </HeaderText>
      {close}
    </HeaderRoot>
  );
};

/**
 * The dialog's main text, inside `Dialog.Body`. Screen readers announce it
 * with the title.
 */
const Description = ({
  children,
  'data-testid': testId,
}: DialogDescriptionProps) => {
  const P = primitives(useContext(KindContext));
  const { descriptionId, setHasDescription } = useContext(ContentContext);
  useLayoutEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);
  return (
    <P.Description asChild id={descriptionId}>
      <Text as="p" variant="body2" data-testid={testId}>
        {children}
      </Text>
    </P.Description>
  );
};

/** Free content (fields, lists, text). Scrolls when it does not fit. */
const Body = ({
  children,
  className,
  'data-testid': testId,
}: DialogBodyProps) => (
  <BodyRoot className={className} data-testid={testId}>
    {children}
  </BodyRoot>
);

/** Actions: Cancel first, then the main action on the right. */
const Footer = ({
  align = 'end',
  start,
  children,
  className,
  'data-testid': testId,
}: DialogFooterProps) => {
  return (
    <FooterRoot $align={align} className={className} data-testid={testId}>
      {start && <FooterStart>{start}</FooterStart>}
      {children}
    </FooterRoot>
  );
};

/**
 * Modal dialog: `Dialog.Root` › `Dialog.Content` › `Dialog.Header` (title,
 * optional subtitle), `Dialog.Body` (with `Dialog.Description` for text),
 * `Dialog.Footer`. Behavior (focus trap, Escape, scroll lock,
 * return focus) from the headless Radix primitive; styles from DS tokens.
 *
 * For "Are you sure?" questions, use `ConfirmDialog`.
 */
export const Dialog = {
  Root,
  Trigger,
  Content,
  Header,
  Body,
  Description,
  Footer,
  Close,
};

/**
 * Drawer: a `Dialog` that sits on the right (or left) edge of the window,
 * full height, and slides in. Same parts and behavior (focus trap, Escape,
 * scroll lock, return focus). Use it to edit or inspect a record without
 * leaving the page; use `Dialog` for short, focused tasks.
 *
 * @example
 * <Drawer.Root>
 *   <Drawer.Trigger asChild><Button>Edit</Button></Drawer.Trigger>
 *   <Drawer.Content>
 *     <Drawer.Header title="Edit location" />
 *     <Drawer.Body>…</Drawer.Body>
 *     <Drawer.Footer>…</Drawer.Footer>
 *   </Drawer.Content>
 * </Drawer.Root>
 */
const DrawerContent = forwardRef<
  HTMLDivElement,
  Omit<DialogContentProps, 'side'> & { side?: 'left' | 'right' }
>(({ side = 'right', ...props }, ref) => (
  <Content ref={ref} side={side} {...props} />
));
DrawerContent.displayName = 'Drawer.Content';

export const Drawer = {
  Root,
  Trigger,
  Content: DrawerContent,
  Header,
  Body,
  Description,
  Footer,
  Close,
};

export {
  DIALOG_SIZES,
  DRAWER_WIDTH,
  DIALOG_WIDTH,
  DIALOG_MIN_HEIGHT,
  DIALOG_MAX_HEIGHT,
  DIALOG_STATUSES,
} from './constants';
export type {
  DialogRootProps,
  DialogContentProps,
  DialogHeaderProps,
  DialogBodyProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogSide,
  DialogSize,
  DialogStatus,
} from './types';
