import { describe, expect, it } from 'vitest';
import type { Product } from '../types';
import {
  selectCartItems,
  selectDetailedCartItems,
  selectItemCount,
  selectTotalPrice,
} from './selectors';
import type { RootState } from './store';

const sampleProducts: Product[] = [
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

function makeState(
  cartItems: RootState['cart']['items'],
  products: Product[] = sampleProducts,
): RootState {
  return {
    cart: { items: cartItems },
    products: { items: products, status: 'succeeded', error: null },
  };
}

describe('cart selectors', () => {
  it('returns 0 count and 0 total price for empty cart', () => {
    const state = makeState([]);

    expect(selectCartItems(state)).toEqual([]);
    expect(selectItemCount(state)).toBe(0);
    expect(selectTotalPrice(state)).toBe(0);
  });

  it('calculates total item count and price for known products', () => {
    const state = makeState([
      { id: 1, quantity: 2 },
      { id: 2, quantity: 3 },
    ]);

    expect(selectItemCount(state)).toBe(5);
    expect(selectTotalPrice(state)).toBe(81);
  });

  it('joins cart items with known products and skips unknown ids', () => {
    const state = makeState([
      { id: 2, quantity: 3 },
      { id: 999, quantity: 5 },
      { id: 1, quantity: 2 },
    ]);

    expect(selectDetailedCartItems(state)).toEqual([
      { product: sampleProducts[1], quantity: 3 },
      { product: sampleProducts[0], quantity: 2 },
    ]);
  });

  it('ignores unknown product ids when calculating total price', () => {
    const state = makeState([
      { id: 1, quantity: 2 },
      { id: 999, quantity: 5 },
    ]);

    expect(selectItemCount(state)).toBe(7);
    expect(selectTotalPrice(state)).toBe(21);
  });
});
