import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../types';
import productsReducer, { fetchProducts } from './productsSlice';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Test Backpack',
    price: 109.95,
    description: 'A sturdy everyday backpack',
    category: 'bags',
    image: 'https://example.com/backpack.png',
    rating: { rate: 4.5, count: 120 },
  },
];

function createTestStore() {
  return configureStore({
    reducer: {
      products: productsReducer,
    },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('productsSlice fetchProducts', () => {
  it('stores products and sets status to succeeded on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockProducts), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const store = createTestStore();
    await store.dispatch(fetchProducts());

    const state = store.getState().products;
    expect(state.status).toBe('succeeded');
    expect(state.error).toBeNull();
    expect(state.items).toEqual(mockProducts);
  });

  it('sets status to failed and stores error on HTTP 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Internal Server Error', { status: 500 }),
    );

    const store = createTestStore();
    await store.dispatch(fetchProducts());

    const state = store.getState().products;
    expect(state.status).toBe('failed');
    expect(state.error).toBeTruthy();
    expect(state.items).toEqual([]);
  });

  it('sets status to failed on network rejection', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    const store = createTestStore();
    await store.dispatch(fetchProducts());

    const state = store.getState().products;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Network down');
    expect(state.items).toEqual([]);
  });
});
