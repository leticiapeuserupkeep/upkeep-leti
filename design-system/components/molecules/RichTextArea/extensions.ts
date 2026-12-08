import { Extension, Mark, mergeAttributes } from '@tiptap/core';

/**
 * Small formatting extensions for RichTextArea, written here so the DS does
 * not need extra TipTap packages: underline, strike and paragraph
 * alignment.
 */

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    dsUnderline: { toggleUnderline: () => ReturnType };
    dsStrike: { toggleStrike: () => ReturnType };
    dsTextAlign: { setTextAlign: (align: TextAlign) => ReturnType };
  }
}

export type TextAlign = 'left' | 'center' | 'right';

export const Underline = Mark.create({
  name: 'underline',
  parseHTML: () => [{ tag: 'u' }, { style: 'text-decoration=underline' }],
  renderHTML: ({ HTMLAttributes }) => ['u', mergeAttributes(HTMLAttributes), 0],
  addCommands() {
    return {
      toggleUnderline:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
  addKeyboardShortcuts() {
    return { 'Mod-u': () => this.editor.commands.toggleUnderline() };
  },
});

export const Strike = Mark.create({
  name: 'strike',
  parseHTML: () => [
    { tag: 's' },
    { tag: 'del' },
    { style: 'text-decoration=line-through' },
  ],
  renderHTML: ({ HTMLAttributes }) => ['s', mergeAttributes(HTMLAttributes), 0],
  addCommands() {
    return {
      toggleStrike:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
  addKeyboardShortcuts() {
    return { 'Mod-Shift-s': () => this.editor.commands.toggleStrike() };
  },
});

/** Paragraph alignment (left is the default and is not written out). */
export const TextAlignExtension = Extension.create({
  name: 'textAlign',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph'],
        attributes: {
          textAlign: {
            default: 'left',
            parseHTML: (el: HTMLElement) => el.style.textAlign || 'left',
            renderHTML: (attrs: Record<string, unknown>) =>
              (attrs.textAlign as TextAlign) === 'left'
                ? {}
                : { style: `text-align: ${attrs.textAlign}` },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setTextAlign:
        (align: TextAlign) =>
        ({ commands }) =>
          commands.updateAttributes('paragraph', { textAlign: align }),
    };
  },
  addKeyboardShortcuts() {
    return {
      'Mod-Shift-l': () => this.editor.commands.setTextAlign('left'),
      'Mod-Shift-e': () => this.editor.commands.setTextAlign('center'),
      'Mod-Shift-r': () => this.editor.commands.setTextAlign('right'),
    };
  },
});
