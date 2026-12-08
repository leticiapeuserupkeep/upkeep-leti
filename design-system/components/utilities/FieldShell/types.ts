/**
 * Shared control size scale for fields (same heights as Button, Badge,
 * Dropdown): sm 24 · md 32 · lg 40 · xl 48. No `xs`: 20px is too small to
 * type in or read a selected value comfortably.
 */
export type FieldSize = 'sm' | 'md' | 'lg' | 'xl';

export interface FieldSizeConfig {
  height: string;
  fontSize: string;
  lineHeight: string;
  paddingX: string;
  iconSize: string;
  borderRadius: string;
}

/** What a DS control reads from the Field around it. */
export interface FieldContextValue {
  id: string;
  /** Id of the Field label, for controls a <label for> cannot name (radio groups). */
  labelId?: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  size: FieldSize;
}
