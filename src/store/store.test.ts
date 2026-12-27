import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../types';
import { add } from './cartSlice';
import { CART_STORAGE_KEY } from './persistence';
import { fetchProducts } from './productsSlice';
import { createStore } from './store';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Test Product',
    price: 25,
    description: 'Description',
    category: 'category',
    image: 'https://example.com/product.png',
    rating: { rate: 4.2, count: 10 },
  },
];

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('store integration with persistence', () => {
  it('persists only { id, quantity } items in localStorage on add', () => {
    const testStore = createStore({ items: [] });

    testStore.dispatch(add(42));

    const savedRaw = localStorage.getItem(CART_STORAGE_KEY);
    expect(savedRaw).not.toBeNull();

    const parsed: unknown = JSON.parse(savedRaw ?? '{}');
    expect(parsed).toEqual({
      items: [{ id: 42, quantity: 1 }],
    });
  });

  it('restores preloaded cart into initial state', () => {
    const testStore = createStore({
      items: [
        { id: 1, quantity: 3 },
        { id: 7, quantity: 2 },
      ],
    });

    expect(testStore.getState().cart).toEqual({
      items: [
        { id: 1, quantity: 3 },
        { id: 7, quantity: 2 },
      ],
    });
  });

  it('does not write to localStorage when only products state changes', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const testStore = createStore({ items: [{ id: 1, quantity: 1 }] });

    testStore.dispatch(fetchProducts.fulfilled(mockProducts, 'request-id'));

    expect(testStore.getState().products.items).toEqual(mockProducts);
    expect(setItemSpy).not.toHaveBeenCalled();
  });
});
