import React, {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { ChangeEvent } from 'react';
import { useFieldContext } from '../../utilities/FieldShell';
import { TextBoxExtras } from './parts';
import { TextAreaInput, TextBox } from './styled';
import type { TextAreaProps } from './types';

/**
 * Multi-line text field. Same box as the text field (border, hover, focus
 * ring, error, disabled, read-only), growing with the text from `rows` to
 * `maxRows`, then scrolling. Optional character count and "Write with AI"
 * button at the bottom right, inside the box.
 *
 * Use it inside a `Field` for the label, helper and error (DS rule 11).
 * For bold, italic, alignment and sizes use `RichTextArea`.
 *
 * @example
 * <Field label="Description" hint="Shown on the work order">
 *   <TextArea value={text} onChange={setText} maxLength={500} showCount onWriteWithAI={draft} />
 * </Field>
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      size: sizeProp,
      rows = 3,
      maxRows = 10,
      invalid: invalidProp,
      disabled,
      readOnly,
      required: requiredProp,
      id: idProp,
      showCount,
      maxLength,
      onWriteWithAI,
      aiLabel,
      aiLoading,
      'aria-describedby': describedByProp,
      'data-testid': testId,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'md';
    const invalid = invalidProp ?? field?.invalid ?? false;
    const required = requiredProp ?? field?.required ?? false;
    const autoId = useId();
    const id = idProp ?? field?.id ?? autoId;
    const counterId = `${id}-count`;
    const describedBy =
      [describedByProp ?? field?.describedBy, showCount ? counterId : undefined]
        .filter(Boolean)
        .join(' ') || undefined;

    const [inner, setInner] = useState(defaultValue ?? '');
    const text = value ?? inner;

    const local = useRef<HTMLTextAreaElement | null>(null);
    const setRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        local.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Grow with the text between `rows` and `maxRows` lines.
    useLayoutEffect(() => {
      const el = local.current;
      if (!el || typeof window === 'undefined') return;
      const cs = window.getComputedStyle(el);
      const line = parseFloat(cs.lineHeight) || 20;
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      el.style.height = 'auto';
      const min = rows * line + pad;
      const max = maxRows * line + pad;
      el.style.height = `${Math.min(Math.max(el.scrollHeight, min), max)}px`;
    }, [text, rows, maxRows, size]);

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      if (value === undefined) setInner(event.target.value);
      onChange?.(event.target.value);
    };

    return (
      <TextBox
        $size={size}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        className={className}
        style={style}
        onMouseDown={(e: React.MouseEvent) => {
          // Clicks on the padding focus the text (not the AI button).
          if (e.target === e.currentTarget) {
            e.preventDefault();
            local.current?.focus();
          }
        }}
      >
        <TextAreaInput
          {...rest}
          ref={setRef}
          id={id}
          rows={rows}
          value={text}
          onChange={handleChange}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          maxLength={maxLength}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          data-testid={testId}
        />
        <TextBoxExtras
          count={text.length}
          showCount={showCount}
          maxLength={maxLength}
          onWriteWithAI={onWriteWithAI}
          aiLabel={aiLabel}
          aiLoading={aiLoading}
          disabled={disabled || readOnly}
          counterId={counterId}
          testId={testId}
        />
      </TextBox>
    );
  },
);

TextArea.displayName = 'TextArea';

export type { TextAreaProps, TextBoxExtrasProps } from './types';
export default TextArea;
