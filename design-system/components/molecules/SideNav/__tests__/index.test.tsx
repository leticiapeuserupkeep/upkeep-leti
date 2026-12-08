import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNav } from '../index';
import type { SideNavSection } from '../types';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const SECTIONS: SideNavSection[] = [
  {
    key: 'core',
    title: 'Core',
    icon: <svg data-testid="core-icon" />,
    items: [
      { key: 'wo', label: 'Work Orders', icon: <svg /> },
      { key: 'sched', label: 'Scheduler', icon: <svg /> },
      { key: 'off', label: 'Off', icon: <svg />, disabled: true },
    ],
  },
  {
    key: 'res',
    title: 'Resources',
    icon: <svg />,
    items: [{ key: 'assets', label: 'Assets', icon: <svg />, href: '/assets' }],
  },
];

describe('SideNav', () => {
  it('shows the groups and rows', () => {
    render(<SideNav sections={SECTIONS} data-testid="nav" />);
    expect(
      screen.getByRole('navigation', { name: 'Main' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Core')).toBeInTheDocument();
    expect(screen.getByText('Work Orders')).toBeInTheDocument();
  });

  it('marks the current page and reports a pick', async () => {
    const onChange = jest.fn();
    render(
      <SideNav
        sections={SECTIONS}
        value="wo"
        onValueChange={onChange}
        data-testid="nav"
      />,
    );
    expect(screen.getByTestId('nav-item-wo')).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.click(screen.getByText('Scheduler'));
    expect(onChange).toHaveBeenCalledWith('sched');
  });

  it('does not pick a disabled row', async () => {
    const onChange = jest.fn();
    render(<SideNav sections={SECTIONS} onValueChange={onChange} />);
    fireEvent.click(screen.getByText('Off'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders a link for rows with href', () => {
    render(<SideNav sections={SECTIONS} />);
    expect(screen.getByRole('link', { name: 'Assets' })).toHaveAttribute(
      'href',
      '/assets',
    );
  });

  it('folds and unfolds a group', async () => {
    render(<SideNav sections={SECTIONS} />);
    const toggle = screen.getByRole('button', { name: 'Toggle Core' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(screen.queryByText('Work Orders')).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(screen.getByText('Work Orders')).toBeInTheDocument();
  });

  it('starts with the groups in defaultCollapsed folded', () => {
    render(<SideNav sections={SECTIONS} defaultCollapsed={['core']} />);
    expect(screen.queryByText('Work Orders')).not.toBeInTheDocument();
    expect(screen.getByText('Assets')).toBeInTheDocument();
  });

  it('minimized: one icon button per group, no titles or logo', () => {
    render(
      <SideNav
        sections={SECTIONS}
        minimized
        logo={<span>Logo</span>}
        value="wo"
      />,
    );
    expect(screen.queryByText('Core')).not.toBeInTheDocument();
    expect(screen.queryByText('Logo')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Core' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('minimized: hovering a group opens a menu with its pages', async () => {
    const onChange = jest.fn();
    render(<SideNav sections={SECTIONS} minimized onValueChange={onChange} />);
    expect(screen.queryByText('Scheduler')).not.toBeInTheDocument();
    await userEvent.hover(screen.getByRole('button', { name: 'Core' }));
    const item = await screen.findByRole('menuitem', { name: 'Scheduler' });
    await userEvent.click(item);
    expect(onChange).toHaveBeenCalledWith('sched');
  });

  it('shows the setup button with its progress and reports a click', async () => {
    const onClick = jest.fn();
    render(
      <SideNav
        sections={SECTIONS}
        setup={{
          label: 'Setup your account',
          progress: 40,
          onClick,
          'data-testid': 'setup',
        }}
      />,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Setup your account' }),
    );
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByTestId('setup')).not.toHaveAttribute('aria-current');
  });

  it('marks the setup button as current and keeps it as a ring when minimized', () => {
    render(
      <SideNav
        sections={SECTIONS}
        minimized
        setup={{ label: 'Setup your account', current: true }}
      />,
    );
    const btn = screen.getByRole('button', { name: 'Setup your account' });
    expect(btn).toHaveAttribute('aria-current', 'page');
    expect(btn).not.toHaveTextContent('Setup your account');
  });

  it('shows the account button and keeps only the avatar when minimized', async () => {
    const onClick = jest.fn();
    const account = {
      name: 'Tastemade',
      detail: 'ana@x.com',
      avatar: <span>T</span>,
      onClick,
    };
    const { rerender } = render(
      <SideNav sections={SECTIONS} account={account} />,
    );
    expect(screen.getByText('ana@x.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Tastemade/ }));
    expect(onClick).toHaveBeenCalled();
    rerender(<SideNav sections={SECTIONS} account={account} minimized />);
    expect(screen.queryByText('ana@x.com')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Tastemade' }),
    ).toBeInTheDocument();
  });
});
