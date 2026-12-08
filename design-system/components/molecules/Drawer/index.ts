import { Drawer as DrawerBase } from '../Dialog';
import {
  DetailHeader,
  Pager,
  Properties,
  Section,
  Sections,
  scrollToSection,
  useSectionSpy,
} from './parts';

export { DRAWER_WIDTH, DIALOG_SIZES as DRAWER_SIZES } from '../Dialog';
export type {
  DialogSize as DrawerSize,
  DialogContentProps as DrawerContentProps,
} from '../Dialog';
export type {
  DrawerDetailHeaderProps,
  DrawerPagerProps,
  DrawerPropertyItem,
} from './parts';

/**
 * Drawer: `Dialog` docked to a window edge, plus the parts of a record's
 * detail view: `DetailHeader` (close, title, status, actions, tabs),
 * `Sections` / `Section` (collapsible), `Properties` (label / value rows) and
 * `scrollToSection` (for tabs that jump to a section) and `Pager` (Previous / Next bar at the bottom).
 */
export const Drawer = {
  ...DrawerBase,
  DetailHeader,
  Sections,
  Section,
  Properties,
  Pager,
  scrollToSection,
  useSectionSpy,
};
