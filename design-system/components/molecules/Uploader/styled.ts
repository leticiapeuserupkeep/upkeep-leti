import styled from 'styled-components';
import type { UploaderSize, UploaderStatus } from './types';

export const Wrapper = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  width: 100%;
  font-family: inherit;
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
`;

type ZoneProps = {
  $size: UploaderSize;
  $status: UploaderStatus;
  $dragging: boolean;
  $disabled: boolean;
};

/** Flat drop zone: neutral rest, light gray while uploading, blue while dragging, red on error. */
export const Zone = styled.div<ZoneProps>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ $size }: ZoneProps) =>
    $size === 'sm' ? 'var(--space-xl)' : 'var(--space-lg)'};
  width: 100%;
  padding: 40px;
  border: 1px solid var(--color-border-neutral-rest);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface-neutral-contrast-light);
  text-align: center;
  transition: background-color var(--motion-duration-base)
      var(--motion-ease-standard),
    border-color var(--motion-duration-base) var(--motion-ease-standard);

  ${({ $status, $dragging }: ZoneProps) =>
    $status === 'error'
      ? `
    background-color: var(--color-surface-error-soft-rest);
    border-color: var(--color-border-error-rest);
  `
      : $status === 'uploading'
      ? `
    background-color: var(--color-background-subtle);
  `
      : $dragging
      ? `
    background-color: var(--color-surface-accent-soft-hover);
    border-color: var(--color-border-accent-soft-hover);
  `
      : ''}

  ${({ $disabled }: ZoneProps) => ($disabled ? 'opacity: 0.5;' : '')}
`;

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
`;

export const IconBox = styled.span<{ $size: UploaderSize; $error: boolean }>`
  display: inline-flex;
  color: ${({ $error }: { $error: boolean }) =>
    $error ? 'var(--color-icon-error)' : 'var(--color-icon-soft)'};

  & > svg {
    width: ${({ $size }: { $size: UploaderSize }) =>
      $size === 'sm' ? '28px' : '40px'};
    height: ${({ $size }: { $size: UploaderSize }) =>
      $size === 'sm' ? '28px' : '40px'};
  }
`;

export const Texts = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2xs);
`;

export const HiddenInput = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  border: 0;
`;
