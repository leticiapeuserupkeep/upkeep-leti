import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Accordion } from '../index';

const renderAccordion = (
  props: Partial<React.ComponentProps<typeof Accordion.Root>> = {},
) =>
  render(
    <Accordion.Root type="single" collapsible {...(props as object)}>
      <Accordion.Item value="a" title="First" data-testid="a">
        Alpha content
      </Accordion.Item>
      <Accordion.Item value="b" title="Second" data-testid="b" badge="New">
        Beta content
      </Accordion.Item>
    </Accordion.Root>,
  );

describe('Accordion', () => {
  it('shows the titles as buttons, closed by default', () => {
    renderAccordion();
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByText('Alpha content')).not.toBeInTheDocument();
  });

  it('opens an item on click and closes it again when collapsible', () => {
    renderAccordion();
    const first = screen.getByRole('button', { name: 'First' });
    fireEvent.click(first);
    expect(screen.getByText('Alpha content')).toBeInTheDocument();
    expect(first).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'false');
  });

  it('single: opening one closes the other', () => {
    renderAccordion({ defaultValue: 'a' } as never);
    fireEvent.click(screen.getByRole('button', { name: /Second/ }));
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByText('Beta content')).toBeInTheDocument();
  });

  it('multiple: keeps several open', () => {
    render(
      <Accordion.Root type="multiple" defaultValue={['a']}>
        <Accordion.Item value="a" title="First">
          Alpha content
        </Accordion.Item>
        <Accordion.Item value="b" title="Second">
          Beta content
        </Accordion.Item>
      </Accordion.Root>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Second' }));
    expect(screen.getByText('Alpha content')).toBeInTheDocument();
    expect(screen.getByText('Beta content')).toBeInTheDocument();
  });

  it('sets the title size per size: 12px sm, 14px md, 16px lg', () => {
    const { rerender } = render(
      <Accordion.Root type="single" collapsible size="md">
        <Accordion.Item value="a" title="First">
          x
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(screen.getByText('First')).toHaveStyle({
      fontSize: 'var(--text-font-size-sm)',
    });
    rerender(
      <Accordion.Root type="single" collapsible size="sm">
        <Accordion.Item value="a" title="First">
          x
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(screen.getByText('First')).toHaveStyle({
      fontSize: 'var(--text-font-size-xs)',
    });
    rerender(
      <Accordion.Root type="single" collapsible size="lg">
        <Accordion.Item value="a" title="First">
          x
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(screen.getByText('First')).toHaveStyle({
      fontSize: 'var(--text-font-size-md)',
    });
  });

  it('has an xl size with the 14px title and roomier rows', () => {
    const { container } = render(
      <Accordion.Root type="single" collapsible size="xl">
        <Accordion.Item value="a" title="First">
          x
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(screen.getByText('First')).toHaveStyle({
      fontSize: 'var(--text-font-size-md)',
    });
    expect(container.querySelector('[data-size="xl"]')).not.toBeNull();
  });

  it('shows up to two action buttons that do not toggle the item', () => {
    const onFirst = jest.fn();
    const onSecond = jest.fn();
    render(
      <Accordion.Root type="single" collapsible>
        <Accordion.Item
          value="a"
          title="First"
          actions={[
            { label: 'Review', onClick: onFirst },
            { label: 'Dismiss', onClick: onSecond },
            { label: 'Third' },
          ]}
          data-testid="a"
        >
          Alpha content
        </Accordion.Item>
      </Accordion.Root>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Alpha content')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Third' })).toBeNull();
    expect(screen.getByTestId('a-action-1')).toBeInTheDocument();
  });

  it('shows the badge in the header', () => {
    renderAccordion();
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('puts the chevron button on the right by default', () => {
    renderAccordion();
    const trigger = screen.getByRole('button', { name: 'First' });
    expect(trigger.parentElement?.lastElementChild).toBe(trigger);
  });

  it('puts the chevron button first with chevron="leading"', () => {
    render(
      <Accordion.Root type="single" collapsible chevron="leading">
        <Accordion.Item value="a" title="First">
          x
        </Accordion.Item>
      </Accordion.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'First' });
    expect(trigger.parentElement?.firstElementChild).toBe(trigger);
  });

  it('does not open a disabled item', () => {
    render(
      <Accordion.Root type="single" collapsible>
        <Accordion.Item value="a" title="First" disabled>
          Alpha content
        </Accordion.Item>
      </Accordion.Root>,
    );
    const first = screen.getByRole('button', { name: 'First' });
    expect(first).toBeDisabled();
    fireEvent.click(first);
    expect(screen.queryByText('Alpha content')).not.toBeInTheDocument();
  });

  it('forwards data-testid to item, trigger and content', () => {
    renderAccordion({ defaultValue: 'a' } as never);
    expect(screen.getByTestId('a')).toBeInTheDocument();
    expect(screen.getByTestId('a-trigger')).toBeInTheDocument();
    expect(screen.getByTestId('a-content')).toBeInTheDocument();
  });
});
