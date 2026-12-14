import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('renders the input, the units selector and both unit options', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Units' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Metric' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Imperial' })).toBeInTheDocument();
  });

  it('shows the typed city in the input', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={vi.fn()} />);
    await user.type(screen.getByRole('textbox', { name: 'City' }), 'London');
    expect(screen.getByRole('textbox', { name: 'City' })).toHaveValue('London');
  });

  it('submits the city with the selected units', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'City' }), 'London');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });

  it('does not call onSearch when the input is empty', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSearch={onSearch} />);

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});
