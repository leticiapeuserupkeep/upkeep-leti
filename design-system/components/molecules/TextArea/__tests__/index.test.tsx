import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { TextArea } from '../index';
import { Field } from '../../Field';

describe('TextArea', () => {
  it('takes label, helper and error from a Field', () => {
    render(
      <Field label="Description" error="Add a description">
        <TextArea />
      </Field>,
    );
    const box = screen.getByRole('textbox', { name: 'Description' });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription('Add a description');
  });

  it('counts characters and links the count', () => {
    const Demo = () => {
      const [v, setV] = useState('abc');
      return (
        <TextArea
          aria-label="Notes"
          value={v}
          onChange={setV}
          showCount
          maxLength={5}
          data-testid="notes"
        />
      );
    };
    render(<Demo />);
    expect(screen.getByTestId('notes-count')).toHaveTextContent('3 / 5');
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'abcde' },
    });
    expect(screen.getByTestId('notes-count')).toHaveTextContent('5 / 5');
    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '5');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('5 / 5');
  });

  it('shows the AI button only when asked', () => {
    const onWriteWithAI = jest.fn();
    const { rerender } = render(<TextArea aria-label="Notes" />);
    expect(
      screen.queryByRole('button', { name: 'Write with AI' }),
    ).not.toBeInTheDocument();
    rerender(<TextArea aria-label="Notes" onWriteWithAI={onWriteWithAI} />);
    fireEvent.click(screen.getByRole('button', { name: 'Write with AI' }));
    expect(onWriteWithAI).toHaveBeenCalled();
  });

  it('works uncontrolled and reports text', () => {
    const onChange = jest.fn();
    render(
      <TextArea aria-label="Notes" defaultValue="hi" onChange={onChange} />,
    );
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'hello' },
    });
    expect(onChange).toHaveBeenCalledWith('hello');
    expect(screen.getByRole('textbox')).toHaveValue('hello');
  });
});
