import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../test/renderWithProviders';
import type { Product } from '../types';
import { ProductList } from './ProductList';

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

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProductList', () => {
  it('renders product cards after a successful fetch', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify(products), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );

    renderWithProviders(<ProductList />);

    expect(await screen.findByText('Product A')).toBeInTheDocument();
    expect(screen.getByText('Product B')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /add .* to cart/iu })).toHaveLength(2);
  });

  it('shows an alert on HTTP 500', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('Internal Server Error', { status: 500 }))),
    );

    renderWithProviders(<ProductList />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/failed to fetch products \(http 500\)/iu);
  });
});
