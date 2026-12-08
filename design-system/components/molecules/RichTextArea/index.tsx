import React, { useEffect, useId } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import TextNode from '@tiptap/extension-text';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import { CharacterCount, Placeholder, UndoRedo } from '@tiptap/extensions';
import { IconBold } from 'design-system/icons/outlined';
import { IconItalic } from 'design-system/icons/outlined';
import { IconUnderline } from 'design-system/icons/outlined';
import { IconStrikeThrough } from 'design-system/icons/outlined';
import { IconAlignmentLeft } from 'design-system/icons/outlined';
import { IconAlignmentCenter } from 'design-system/icons/outlined';
import { IconAlignmentRight } from 'design-system/icons/outlined';
import { IconButton } from '../../atoms/Button';
import { useFieldContext } from '../../utilities/FieldShell';
import { TextBox } from '../TextArea/styled';
import { TextBoxExtras } from '../TextArea/parts';
import { Strike, TextAlignExtension, Underline } from './extensions';
import type { TextAlign } from './extensions';
import { EditorArea, Toolbar, ToolbarDivider } from './styled';
import type {
  RichTextAreaLabels,
  RichTextAreaProps,
  RichTextTool,
} from './types';

const ALL_TOOLS: RichTextTool[] = [
  'bold',
  'italic',
  'underline',
  'strike',
  'align',
];

const DEFAULT_LABELS: Required<RichTextAreaLabels> = {
  toolbar: 'Formatting',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  alignLeft: 'Align left',
  alignCenter: 'Align center',
  alignRight: 'Align right',
};

/**
 * Text area with simple formatting: bold, italic, underline,
 * strikethrough and alignment, on a bar inside the box. Same field box,
 * count and "Write with AI" as `TextArea`. Value is HTML.
 *
 * Active tools show as pressed in neutral (DS rule 12: chosen states are
 * not blue). Keyboard: ⌘B, ⌘I, ⌘U, ⌘⇧S, ⌘⇧L/E/R, undo/redo.
 *
 * @example
 * <Field label="Instructions">
 *   <RichTextArea value={html} onChange={(h) => setHtml(h)} showCount maxLength={2000} />
 * </Field>
 */
export const RichTextArea = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  size: sizeProp,
  toolbar = true,
  tools = ALL_TOOLS,
  rows = 3,
  maxRows = 12,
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
  labels: labelsProp,
  'aria-label': ariaLabel,
  'aria-describedby': describedByProp,
  'data-testid': testId,
  className,
  style,
}: RichTextAreaProps) => {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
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

  const editor = useEditor({
    immediatelyRender: true,
    editable: !disabled && !readOnly,
    content: value ?? defaultValue ?? '',
    extensions: [
      Document,
      Paragraph,
      TextNode,
      Bold,
      Italic,
      Underline,
      Strike,
      TextAlignExtension,
      UndoRedo,
      Placeholder.configure({ placeholder: placeholder ?? '' }),
      CharacterCount.configure({ limit: maxLength ?? null }),
    ],
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
        ...(field?.labelId && !ariaLabel
          ? { 'aria-labelledby': field.labelId }
          : {}),
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(invalid ? { 'aria-invalid': 'true' } : {}),
        ...(required ? { 'aria-required': 'true' } : {}),
        ...(testId ? { 'data-testid': testId } : {}),
      },
    },
    onUpdate: ({ editor: e }) => onChange?.(e.getHTML(), e.getText()),
  });

  // Follow controlled value and editability.
  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!disabled && !readOnly);
  }, [editor, disabled, readOnly]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive('bold') ?? false,
      italic: e?.isActive('italic') ?? false,
      underline: e?.isActive('underline') ?? false,
      strike: e?.isActive('strike') ?? false,
      align: ((e?.getAttributes('paragraph').textAlign as TextAlign) ??
        'left') as TextAlign,
      count: (e?.storage.characterCount?.characters?.() as number) ?? 0,
    }),
  });

  const off = disabled || readOnly;
  const has = (t: RichTextTool) => tools.includes(t);
  const run = (fn: () => void) => () => fn();
  const tool = (
    key: 'bold' | 'italic' | 'underline' | 'strike',
    icon: React.ReactNode,
    label: string,
    action: () => void,
  ) =>
    has(key) ? (
      <IconButton
        key={key}
        // Pressed is neutral, not blue (DS rule 12).
        variant={state?.[key] ? 'soft' : 'ghost'}
        intent="neutral"
        size="sm"
        icon={icon}
        aria-label={label}
        aria-pressed={state?.[key] ?? false}
        disabled={off}
        onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
        onClick={run(action)}
        data-testid={testId ? `${testId}-${key}` : undefined}
      />
    ) : null;
  const align = (a: TextAlign, icon: React.ReactNode, label: string) => (
    <IconButton
      key={a}
      variant={state?.align === a ? 'soft' : 'ghost'}
      intent="neutral"
      size="sm"
      icon={icon}
      aria-label={label}
      aria-pressed={state?.align === a}
      disabled={off}
      onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
      onClick={() => editor?.chain().focus().setTextAlign(a).run()}
      data-testid={testId ? `${testId}-align-${a}` : undefined}
    />
  );

  return (
    <TextBox
      $size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      className={className}
      style={style}
    >
      {toolbar && !readOnly ? (
        <Toolbar role="toolbar" aria-label={labels.toolbar} aria-controls={id}>
          {tool('bold', <IconBold />, labels.bold, () =>
            editor?.chain().focus().toggleBold().run(),
          )}
          {tool('italic', <IconItalic />, labels.italic, () =>
            editor?.chain().focus().toggleItalic().run(),
          )}
          {tool('underline', <IconUnderline />, labels.underline, () =>
            editor?.chain().focus().toggleUnderline().run(),
          )}
          {tool('strike', <IconStrikeThrough />, labels.strike, () =>
            editor?.chain().focus().toggleStrike().run(),
          )}
          {has('align') ? (
            <>
              <ToolbarDivider />
              {align('left', <IconAlignmentLeft />, labels.alignLeft)}
              {align('center', <IconAlignmentCenter />, labels.alignCenter)}
              {align('right', <IconAlignmentRight />, labels.alignRight)}
            </>
          ) : null}
        </Toolbar>
      ) : null}
      <EditorArea $rows={rows} $maxRows={maxRows}>
        <EditorContent editor={editor} />
      </EditorArea>
      <TextBoxExtras
        count={state?.count ?? 0}
        showCount={showCount}
        maxLength={maxLength}
        onWriteWithAI={onWriteWithAI}
        aiLabel={aiLabel}
        aiLoading={aiLoading}
        disabled={off}
        counterId={counterId}
        testId={testId}
      />
    </TextBox>
  );
};

export type {
  RichTextAreaProps,
  RichTextAreaLabels,
  RichTextTool,
} from './types';
export type { TextAlign } from './extensions';
export default RichTextArea;
