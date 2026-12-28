import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/renderWithProviders';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

const product: Product = {
  id: 7,
  title: 'White Gold Plated Ring',
  price: 109.95,
  description: 'Classic created wedding engagement solitaire diamond promise ring.',
  category: 'jewelery',
  image: 'https://example.com/ring.png',
  rating: { rate: 3.9, count: 70 },
};

describe('ProductCard', () => {
  it('renders title and price', () => {
    renderWithProviders(<ProductCard product={product} />);

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
  });

  it('adds the product to the cart on Add to cart click', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductCard product={product} />);

    const addButton = screen.getByRole('button', { name: /add .* to cart/iu });

    await user.click(addButton);
    expect(store.getState().cart.items).toEqual([{ id: product.id, quantity: 1 }]);

    await user.click(addButton);
    expect(store.getState().cart.items).toEqual([{ id: product.id, quantity: 2 }]);
  });
});
