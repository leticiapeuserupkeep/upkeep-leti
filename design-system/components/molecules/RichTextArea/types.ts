import type { CSSProperties } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';
import type { TextBoxExtrasProps } from '../TextArea/types';

export type RichTextTool = 'bold' | 'italic' | 'underline' | 'strike' | 'align';

export interface RichTextAreaLabels {
  toolbar?: string;
  bold?: string;
  italic?: string;
  underline?: string;
  strike?: string;
  alignLeft?: string;
  alignCenter?: string;
  alignRight?: string;
}

export interface RichTextAreaProps extends TextBoxExtrasProps {
  /** HTML. Controlled with `onChange`, or pass `defaultValue`. */
  value?: string;
  defaultValue?: string;
  /** Called with the HTML and the plain text. */
  onChange?: (html: string, text: string) => void;
  placeholder?: string;
  /** Text 12 · 14 · 16 · 16px. Inside a `Field`, its size. @default 'md' */
  size?: FieldSize;
  /** Formatting bar on top. @default true */
  toolbar?: boolean;
  /** Which tools to show. @default all */
  tools?: RichTextTool[];
  /** @default 3 */
  rows?: number;
  /** Grows up to this many lines, then scrolls. @default 12 */
  maxRows?: number;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  id?: string;
  /** Localized tooltips and names for the tools. English by default. */
  labels?: RichTextAreaLabels;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
}
