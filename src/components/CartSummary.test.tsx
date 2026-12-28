import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/renderWithProviders';
import type { CartState, Product } from '../types';
import { CartSummary } from './CartSummary';

const products: Product[] = [
  {
    id: 1,
    title: 'Product A',
    price: 10.5,
    description: 'Desc A',
    category: 'cat',
    image: 'https://example.com/a.png',
    rating: { rate: 4, count: 10 },
  },
  {
    id: 2,
    title: 'Product B',
    price: 20,
    description: 'Desc B',
    category: 'cat',
    image: 'https://example.com/b.png',
    rating: { rate: 5, count: 5 },
  },
];

function renderCart(items: CartState['items']) {
  return renderWithProviders(<CartSummary />, {
    preloadedProducts: products,
    preloadedCart: { items },
  });
}

describe('CartSummary rendering', () => {
  it('renders preloaded rows and the total', () => {
    renderCart([
      { id: 1, quantity: 2 },
      { id: 2, quantity: 1 },
    ]);

    expect(screen.getByText('Product A')).toBeInTheDocument();
    expect(screen.getByText('Product B')).toBeInTheDocument();
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $41.00')).toBeInTheDocument();
  });

  it('shows an empty message for an empty cart', () => {
    renderCart([]);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });
});

describe('CartSummary quantity actions', () => {
  it('increase changes quantity and total', async () => {
    const user = userEvent.setup();
    renderCart([{ id: 1, quantity: 2 }]);

    await user.click(screen.getByRole('button', { name: /increase quantity of product a/iu }));

    const row = screen.getByText('Product A').closest('li');
    expect(row).not.toBeNull();
    if (row) {
      expect(within(row).getByText('3')).toBeInTheDocument();
    }
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $31.50')).toBeInTheDocument();
  });

  it('decrease to zero removes the row', async () => {
    const user = userEvent.setup();
    renderCart([{ id: 1, quantity: 1 }]);

    await user.click(screen.getByRole('button', { name: /decrease quantity of product a/iu }));

    expect(screen.queryByText('Product A')).toBeNull();
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('remove clears the row', async () => {
    const user = userEvent.setup();
    renderCart([
      { id: 1, quantity: 1 },
      { id: 2, quantity: 1 },
    ]);

    await user.click(screen.getByRole('button', { name: /remove product a from cart/iu }));

    expect(screen.queryByText('Product A')).toBeNull();
    expect(screen.getByText('Product B')).toBeInTheDocument();
    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();
  });
});
