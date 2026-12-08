import type { HTMLAttributes, ReactNode } from 'react';

/** md 40px padding, 40px icon ✦ · sm 40px padding, 28px icon, small button. */
export type UploaderSize = 'sm' | 'md';

/** What the drop zone shows. `idle` waits for files. */
export type UploaderStatus = 'idle' | 'uploading' | 'error';

export interface UploaderAction {
  label: string;
  onClick?: () => void;
}

export interface UploaderProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'onChange' | 'children' | 'title'
  > {
  /** @default 'md' */
  size?: UploaderSize;
  /** Drives what the drop zone shows. @default 'idle' */
  status?: UploaderStatus;
  /** Called with the chosen or dropped files (already filtered by `accept`). */
  onFilesSelected?: (files: File[]) => void;
  /** File types allowed, as for `<input accept>` ("image/*,.pdf"). */
  accept?: string;
  /** Allow more than one file. @default false */
  multiple?: boolean;
  disabled?: boolean;
  /** Label above the drop zone. */
  label?: ReactNode;
  /** Small ghost button next to the label ("Select from saved files"). */
  labelAction?: UploaderAction;
  /** Main line inside the drop zone. @default 'Drag and drop your file here to upload' */
  title?: ReactNode;
  /** Small line under the title: size and type limits. */
  description?: ReactNode;
  /** Text of the browse button. @default 'Browse files' */
  browseLabel?: string;
  /** Uploading: name of the file in progress. */
  fileName?: ReactNode;
  /** Error: what went wrong. @default 'An error occurred. Please try again.' */
  errorMessage?: ReactNode;
  /** Small line below the drop zone. */
  helper?: ReactNode;
  'data-testid'?: string;
}
