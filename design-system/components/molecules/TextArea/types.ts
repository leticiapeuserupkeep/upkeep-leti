import type { CSSProperties, ReactNode, TextareaHTMLAttributes } from 'react';
import type { FieldSize } from '../../utilities/FieldShell';

/** The bottom-right extras both text areas share. */
export interface TextBoxExtrasProps {
  /** Show a character count at the bottom right ("120 / 500" with `maxLength`). */
  showCount?: boolean;
  /** Hard limit; the count turns red at the limit. */
  maxLength?: number;
  /**
   * Shows a "Write with AI" button at the bottom right, inside the box.
   * What it does (draft, rewrite, summarize) is up to the screen.
   */
  onWriteWithAI?: () => void;
  /** @default 'Write with AI' */
  aiLabel?: string;
  /** Spinner on the AI button while it works. */
  aiLoading?: boolean;
}

export interface TextAreaProps
  extends TextBoxExtrasProps,
    Omit<
      TextareaHTMLAttributes<HTMLTextAreaElement>,
      'size' | 'onChange' | 'value' | 'defaultValue' | 'maxLength' | 'rows'
    > {
  value?: string;
  defaultValue?: string;
  /** Called with the new text. */
  onChange?: (value: string) => void;
  /** Field size: text 12 · 14 · 16 · 16px. Inside a `Field`, its size. @default 'md' */
  size?: FieldSize;
  /** Starting height in lines. @default 3 */
  rows?: number;
  /** Grows with the text up to this many lines, then scrolls. @default 10 */
  maxRows?: number;
  /** Red border and glow. Inside a `Field`, follows its `error`. */
  invalid?: boolean;
  'data-testid'?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
