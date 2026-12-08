import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { RichTextArea } from '../index';
import { Field } from '../../Field';

beforeAll(() => {
  // ProseMirror measures layout; jsdom has none.
  Range.prototype.getBoundingClientRect = () => ({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    toJSON: () => ({}),
  });
  Range.prototype.getClientRects = () =>
    ({
      length: 0,
      item: (): null => null,
      [Symbol.iterator]: [][Symbol.iterator],
    } as unknown as DOMRectList);
  document.elementFromPoint = () => null;
});

describe('RichTextArea', () => {
  it('renders a labelled multi-line textbox with a formatting toolbar', () => {
    render(
      <Field label="Instructions">
        <RichTextArea defaultValue="<p>Hello</p>" data-testid="rt" />
      </Field>,
    );
    const box = screen.getByRole('textbox', { name: 'Instructions' });
    expect(box).toHaveAttribute('aria-multiline', 'true');
    expect(
      screen.getByRole('toolbar', { name: 'Formatting' }),
    ).toBeInTheDocument();
    [
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Align left',
      'Align center',
      'Align right',
    ].forEach((n) =>
      expect(screen.getByRole('button', { name: n })).toBeInTheDocument(),
    );
  });

  it('presses a tool when it is turned on (neutral, not blue)', () => {
    render(<RichTextArea aria-label="Notes" defaultValue="<p>Hello</p>" />);
    const bold = screen.getByRole('button', { name: 'Bold' });
    expect(bold).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(bold);
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Align center' }));
    expect(
      screen.getByRole('button', { name: 'Align center' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('textbox').innerHTML).toContain(
      'text-align: center',
    );
  });

  it('shows only the chosen tools and the count', () => {
    render(
      <RichTextArea
        aria-label="Notes"
        tools={['bold']}
        defaultValue="<p>abc</p>"
        showCount
        maxLength={10}
        data-testid="rt"
      />,
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Italic' }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('rt-count')).toHaveTextContent('3 / 10');
  });
});
