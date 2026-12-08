import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import 'jest-styled-components';
import { Drawer } from '../index';

const renderDetail = (
  header: Partial<React.ComponentProps<typeof Drawer.DetailHeader>> = {},
) =>
  render(
    <Drawer.Root defaultOpen>
      <Drawer.Content aria-label="Record">
        <Drawer.DetailHeader title="Forklift FL" {...header} />
        <Drawer.Body>
          <Drawer.Sections defaultValue={['details']}>
            <Drawer.Section value="details" title="Details">
              <Drawer.Properties
                items={[{ label: 'Model', value: 'X-200' }]}
                data-testid="props"
              />
            </Drawer.Section>
            <Drawer.Section value="parts" title="Parts">
              Parts here
            </Drawer.Section>
          </Drawer.Sections>
        </Drawer.Body>
        <Drawer.Pager
          data-testid="pager"
          actions={<button type="button">Start</button>}
        />
      </Drawer.Content>
    </Drawer.Root>,
  );

describe('Drawer record detail', () => {
  it('shows the record id in the bar and the title with the description in the body', () => {
    renderDetail({ overline: 'WO 234', description: 'A short description' });
    expect(screen.getByText('WO 234')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Forklift FL' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A short description')).toBeInTheDocument();
  });

  it('puts the tabs at the top of the body', () => {
    renderDetail({ tabs: <div data-testid="tabs">Tabs</div> });
    const body = document.querySelector('[data-dialog-body]');
    expect(body).toContainElement(screen.getByTestId('tabs'));
  });

  it('shows label / value rows', () => {
    renderDetail();
    expect(screen.getByText('Model')).toBeInTheDocument();
    expect(screen.getByText('X-200')).toBeInTheDocument();
  });

  it('puts Previous | Next on one side and the actions on the other', () => {
    renderDetail();
    expect(screen.getByText('Previous')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });

  it('tags each section so a tab can scroll to it', () => {
    renderDetail();
    const scrollIntoView = jest.fn();
    const section = document.querySelector<HTMLElement>(
      '[data-drawer-section="parts"]',
    );
    expect(section).not.toBeNull();
    section!.scrollIntoView = scrollIntoView;
    Drawer.scrollToSection('parts');
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
  });

  it('can be controlled to open a section from outside', () => {
    const Controlled = () => {
      const [open, setOpen] = React.useState<string[]>([]);
      return (
        <Drawer.Root defaultOpen>
          <Drawer.Content aria-label="Record">
            <Drawer.Body>
              <button type="button" onClick={() => setOpen(['parts'])}>
                open parts
              </button>
              <Drawer.Sections value={open} onValueChange={setOpen}>
                <Drawer.Section value="parts" title="Parts">
                  Parts here
                </Drawer.Section>
              </Drawer.Sections>
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Root>
      );
    };
    render(<Controlled />);
    expect(screen.queryByText('Parts here')).toBeNull();
    fireEvent.click(screen.getByText('open parts'));
    expect(screen.getByText('Parts here')).toBeInTheDocument();
  });

  it('tells which section is at the top while the body scrolls', () => {
    const seen: string[] = [];
    const Spy = () => {
      Drawer.useSectionSpy((v) => seen.push(v));
      return null;
    };
    render(
      <Drawer.Root defaultOpen>
        <Drawer.Content aria-label="Record">
          <Spy />
          <Drawer.Body>
            <Drawer.Sections defaultValue={['a', 'b']}>
              <Drawer.Section value="a" title="A">
                a
              </Drawer.Section>
              <Drawer.Section value="b" title="B">
                b
              </Drawer.Section>
            </Drawer.Sections>
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>,
    );
    const body = document.querySelector<HTMLElement>('[data-dialog-body]')!;
    act(() => {
      body.dispatchEvent(new Event('scroll'));
    });
    expect(seen.length).toBeGreaterThan(0);
  });
});
