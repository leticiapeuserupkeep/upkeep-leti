import React, { forwardRef, useId, useRef, useState } from 'react';
import { IconCloudUpload } from 'design-system/icons/outlined';
import { IconExclamationTriangle } from 'design-system/icons/outlined';
import { Button } from '../../atoms/Button';
import { Spinner } from '../../atoms/Spinner';
import { Text } from '../../atoms/Text';
import {
  Content,
  Header,
  HiddenInput,
  IconBox,
  Texts,
  Wrapper,
  Zone,
} from './styled';
import type { UploaderProps } from './types';

/** Keeps the files whose type matches `accept` ("image/*,.pdf"); all if empty. */
export const filterByAccept = (files: File[], accept?: string): File[] => {
  if (!accept) return files;
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  return files.filter((file) =>
    rules.some((rule) => {
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
      return file.type === rule;
    }),
  );
};

/**
 * Adds files: drag them onto the zone or press Browse. The zone is flat and
 * neutral at rest, light gray while uploading, blue while a file is dragged
 * over it, and red on error. You own the upload: hand `onFilesSelected` the files, then
 * set `status` to `uploading` and `error` as it goes.
 *
 * Optional `label` (with a ghost `labelAction`) above and `helper` below.
 * Sizes md ✦ and sm.
 *
 * @example
 * <Uploader
 *   label="Upload file(s)"
 *   description="Max File Size: 30MB"
 *   accept="image/*,.pdf"
 *   onFilesSelected={upload}
 * />
 */
export const Uploader = forwardRef<HTMLDivElement, UploaderProps>(
  (
    {
      size = 'md',
      status = 'idle',
      onFilesSelected,
      accept,
      multiple = false,
      disabled = false,
      label,
      labelAction,
      title = 'Drag and drop your file here to upload',
      description,
      browseLabel = 'Browse files',
      fileName,
      errorMessage = 'An error occurred. Please try again.',
      helper,
      'data-testid': testId,
      ...rest
    },
    ref,
  ) => {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const busy = status === 'uploading';
    const locked = disabled || busy;

    const emit = (list: FileList | null) => {
      if (!list || list.length === 0) return;
      const files = filterByAccept(Array.from(list), accept);
      const picked = multiple ? files : files.slice(0, 1);
      if (picked.length > 0) onFilesSelected?.(picked);
    };

    return (
      <Wrapper ref={ref} data-testid={testId} {...rest}>
        {label || labelAction ? (
          <Header>
            {label ? (
              <Text variant="bodyEmphasisSm" as="span">
                {label}
              </Text>
            ) : (
              <span />
            )}
            {labelAction ? (
              <Button
                variant="ghost"
                intent="base"
                size="sm"
                onClick={labelAction.onClick}
                data-testid={testId ? `${testId}-label-action` : undefined}
              >
                {labelAction.label}
              </Button>
            ) : null}
          </Header>
        ) : null}
        <Zone
          $size={size}
          $status={status}
          $dragging={dragging && !locked}
          $disabled={disabled}
          data-status={status}
          data-dragging={dragging && !locked ? 'true' : undefined}
          data-testid={testId ? `${testId}-zone` : undefined}
          onDragOver={(event: React.DragEvent) => {
            if (locked) return;
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event: React.DragEvent) => {
            event.preventDefault();
            setDragging(false);
            if (locked) return;
            emit(event.dataTransfer.files);
          }}
        >
          <Content>
            {busy ? (
              <Spinner size="lg" label="Uploading" />
            ) : (
              <IconBox $size={size} $error={status === 'error'} aria-hidden>
                {status === 'error' ? (
                  <IconExclamationTriangle />
                ) : (
                  <IconCloudUpload />
                )}
              </IconBox>
            )}
            <Texts>
              {busy ? (
                <Text
                  variant="bodySm"
                  color="accent"
                  as="span"
                  data-testid={testId ? `${testId}-file-name` : undefined}
                >
                  {fileName}
                </Text>
              ) : (
                <>
                  <Text variant="bodySm" as="span">
                    {status === 'error' ? errorMessage : title}
                  </Text>
                  {description ? (
                    <Text variant="bodyEmphasisXs" color="subtle" as="span">
                      {description}
                    </Text>
                  ) : null}
                </>
              )}
            </Texts>
          </Content>
          {busy ? null : (
            <Button
              variant="solid"
              intent="base"
              size={size === 'sm' ? 'sm' : 'md'}
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              data-testid={testId ? `${testId}-browse` : undefined}
            >
              {browseLabel}
            </Button>
          )}
          <HiddenInput
            ref={inputRef}
            id={inputId}
            type="file"
            tabIndex={-1}
            aria-hidden
            accept={accept}
            multiple={multiple}
            disabled={locked}
            data-testid={testId ? `${testId}-input` : undefined}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              emit(event.target.files);
              // Lets the same file be chosen again.
              // eslint-disable-next-line no-param-reassign
              event.target.value = '';
            }}
          />
        </Zone>
        {helper ? (
          <Text variant="bodyXs" color="subtle" as="span">
            {helper}
          </Text>
        ) : null}
      </Wrapper>
    );
  },
);
Uploader.displayName = 'Uploader';

export type {
  UploaderAction,
  UploaderProps,
  UploaderSize,
  UploaderStatus,
} from './types';
export default Uploader;
