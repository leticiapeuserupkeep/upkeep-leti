import React from 'react';
import { fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Theme } from '@radix-ui/themes';
import Uploader, { filterByAccept } from '../index';

const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Theme });
const file = (name: string, type: string) => new File(['x'], name, { type });

describe('Uploader', () => {
  it('shows the default title, description and Browse button', () => {
    render(<Uploader description="Max File Size: 30MB" />);
    expect(
      screen.getByText('Drag and drop your file here to upload'),
    ).toBeInTheDocument();
    expect(screen.getByText('Max File Size: 30MB')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Browse files' }),
    ).toBeInTheDocument();
  });

  it('sends the chosen files', () => {
    const onFilesSelected = jest.fn();
    render(<Uploader onFilesSelected={onFilesSelected} data-testid="u" />);
    const png = file('a.png', 'image/png');
    fireEvent.change(screen.getByTestId('u-input'), {
      target: { files: [png] },
    });
    expect(onFilesSelected).toHaveBeenCalledWith([png]);
  });

  it('takes only the first file unless multiple', () => {
    const onFilesSelected = jest.fn();
    const { rerender } = render(
      <Uploader onFilesSelected={onFilesSelected} data-testid="u" />,
    );
    const a = file('a.png', 'image/png');
    const b = file('b.png', 'image/png');
    fireEvent.change(screen.getByTestId('u-input'), {
      target: { files: [a, b] },
    });
    expect(onFilesSelected).toHaveBeenLastCalledWith([a]);
    rerender(
      <Uploader multiple onFilesSelected={onFilesSelected} data-testid="u" />,
    );
    fireEvent.change(screen.getByTestId('u-input'), {
      target: { files: [a, b] },
    });
    expect(onFilesSelected).toHaveBeenLastCalledWith([a, b]);
  });

  it('accepts dropped files and filters by accept', () => {
    const onFilesSelected = jest.fn();
    render(
      <Uploader
        accept="image/*"
        multiple
        onFilesSelected={onFilesSelected}
        data-testid="u"
      />,
    );
    const png = file('a.png', 'image/png');
    const pdf = file('b.pdf', 'application/pdf');
    fireEvent.drop(screen.getByTestId('u-zone'), {
      dataTransfer: { files: [png, pdf] },
    });
    expect(onFilesSelected).toHaveBeenCalledWith([png]);
  });

  it('marks the zone while a file is dragged over it', () => {
    render(<Uploader data-testid="u" />);
    const zone = screen.getByTestId('u-zone');
    fireEvent.dragOver(zone);
    expect(zone).toHaveAttribute('data-dragging', 'true');
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('shows the file name and no button while uploading', () => {
    const onFilesSelected = jest.fn();
    render(
      <Uploader
        status="uploading"
        fileName="photo.png"
        onFilesSelected={onFilesSelected}
        data-testid="u"
      />,
    );
    expect(screen.getByText('photo.png')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Browse files' })).toBeNull();
    fireEvent.drop(screen.getByTestId('u-zone'), {
      dataTransfer: { files: [file('a.png', 'image/png')] },
    });
    expect(onFilesSelected).not.toHaveBeenCalled();
  });

  it('shows the error message on error', () => {
    render(<Uploader status="error" errorMessage="File too large" />);
    expect(screen.getByText('File too large')).toBeInTheDocument();
    expect(
      screen.queryByText('Drag and drop your file here to upload'),
    ).toBeNull();
  });

  it('does nothing when disabled', () => {
    const onFilesSelected = jest.fn();
    render(
      <Uploader disabled onFilesSelected={onFilesSelected} data-testid="u" />,
    );
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeDisabled();
    fireEvent.drop(screen.getByTestId('u-zone'), {
      dataTransfer: { files: [file('a.png', 'image/png')] },
    });
    expect(onFilesSelected).not.toHaveBeenCalled();
  });

  it('shows the label, its action and the helper', () => {
    const onClick = jest.fn();
    render(
      <Uploader
        label="Upload file(s)"
        labelAction={{ label: 'Select from saved files', onClick }}
        helper="Upload up to 3 files"
      />,
    );
    expect(screen.getByText('Upload file(s)')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Select from saved files' }),
    );
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Upload up to 3 files')).toBeInTheDocument();
  });
});

describe('filterByAccept', () => {
  it('matches extensions, wildcards and exact types', () => {
    const files = [
      file('a.png', 'image/png'),
      file('b.pdf', 'application/pdf'),
      file('c.txt', 'text/plain'),
    ];
    expect(filterByAccept(files, '.pdf').map((f) => f.name)).toEqual(['b.pdf']);
    expect(filterByAccept(files, 'image/*').map((f) => f.name)).toEqual([
      'a.png',
    ]);
    expect(filterByAccept(files, 'text/plain,.pdf').map((f) => f.name)).toEqual(
      ['b.pdf', 'c.txt'],
    );
    expect(filterByAccept(files)).toHaveLength(3);
  });
});
