import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/renderWithProviders';
import { Header } from './Header';

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('Header', () => {
  it('shows the item count badge for a preloaded cart', () => {
    renderWithProviders(<Header />, {
      preloadedCart: {
        items: [
          { id: 1, quantity: 2 },
          { id: 2, quantity: 1 },
        ],
      },
    });

    const cartLink = screen.getByRole('link', { name: /cart 3/iu });
    expect(within(cartLink).getByText('3')).toBeInTheDocument();
  });

  it('does not render the badge for an empty cart', () => {
    const { container } = renderWithProviders(<Header />);

    expect(screen.getByRole('link', { name: /^cart$/iu })).toBeInTheDocument();
    expect(container.querySelector('.app-header__badge')).toBeNull();
  });

  it('toggles the theme button text and data-theme on click', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const toggleButton = screen.getByRole('button', { name: /switch to dark theme/iu });
    expect(toggleButton).toHaveTextContent('Dark');
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(toggleButton);

    expect(screen.getByRole('button', { name: /switch to light theme/iu })).toHaveTextContent(
      'Light',
    );
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
