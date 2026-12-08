import type { ElementType, ReactNode } from 'react';

export interface SideNavItem {
  /** Stable key; `value` of the SideNav matches it. */
  key: string;
  label: string;
  icon: ReactNode;
  /** Renders a link. Without it the row is a button. */
  href?: string;
  disabled?: boolean;
  'data-testid'?: string;
}

export interface SideNavSection {
  key: string;
  /** Group title (shown in capitals). */
  title: string;
  /** Icon of the group when the nav is `minimized`; hovering it opens a menu with the group's items. */
  icon: ReactNode;
  items: SideNavItem[];
}

/** The multi-account button: who you are working as, and a way to switch. */
export interface SideNavAccount {
  /** Company or site name. */
  name: string;
  /** Second line (the user's email, the plan). */
  detail?: string;
  /** The account's logo or initial (an Avatar or a Thumbnail), 32px. */
  avatar: ReactNode;
  /** True while the switcher it opens is showing. */
  open?: boolean;
  onClick?: () => void;
  'data-testid'?: string;
}

/** The "Setup your account" button under the header: a label and a progress ring. */
export interface SideNavSetup {
  label: string;
  /** 0 to 100. The ring fills as the setup advances. @default 0 */
  progress?: number;
  /** The setup page is the current one: the button turns solid blue. */
  current?: boolean;
  onClick?: () => void;
  'data-testid'?: string;
}

export interface SideNavLabels {
  /** Accessible name of the nav. @default 'Main' */
  nav?: string;
  /** Accessible name of the button that folds a group; gets the title. @default (title) => `Toggle ${title}` */
  toggle?: (title: string) => string;
}

export interface SideNavProps {
  sections: SideNavSection[];
  /** Key of the current page's item (marked as current). */
  value?: string;
  /** Called when an item is picked. */
  onValueChange?: (key: string) => void;
  /** Only the icons of each group, 56px wide. */
  minimized?: boolean;
  /** Top, left: the product logo. Hidden when `minimized`. */
  logo?: ReactNode;
  /**
   * Top, right: notifications and the avatar (shown in a column when
   * `minimized`, avatar first).
   */
  trailing?: ReactNode;
  /**
   * Multi-account button under the header: the current account with a
   * chevron. Wrap it as the trigger of your switcher menu, or pass `onClick`.
   * When `minimized` only the avatar shows.
   */
  account?: SideNavAccount;
  /**
   * "Setup your account" button under the header, with a progress ring.
   * When `minimized` it shrinks to the ring alone.
   */
  setup?: SideNavSetup;
  /** Bottom: the modules button and the help / settings icon buttons. */
  footer?: ReactNode;
  /** Keys of the groups folded at first. */
  defaultCollapsed?: string[];
  /** Component used for rows with `href` (a router Link). @default 'a' */
  linkComponent?: ElementType;
  labels?: SideNavLabels;
  className?: string;
  'data-testid'?: string;
}
