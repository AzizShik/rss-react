import { beforeEach, describe, expect, it } from 'vitest';
import type { CartState } from '../types';
import { CART_STORAGE_KEY, loadCart, saveCart } from './persistence';

beforeEach(() => {
  localStorage.clear();
});

describe('persistence loadCart', () => {
  it('returns empty cart when key is missing', () => {
    expect(loadCart()).toEqual({ items: [] });
  });

  it('returns empty cart on malformed JSON', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not-valid-json');
    expect(loadCart()).toEqual({ items: [] });
  });

  it('returns empty cart on unexpected shape', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ wrong: 123 }));
    expect(loadCart()).toEqual({ items: [] });
  });

  it('filters out invalid cart items', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        items: [
          { id: 1, quantity: 2 },
          { id: '1', quantity: 2 },
          { id: 2, quantity: 1.5 },
          { id: 3, quantity: 0 },
          { id: 4, quantity: -1 },
          null,
        ],
      }),
    );

    expect(loadCart()).toEqual({
      items: [{ id: 1, quantity: 2 }],
    });
  });
});

describe('persistence saveCart', () => {
  it('roundtrips saved cart state', () => {
    const cart: CartState = {
      items: [
        { id: 1, quantity: 2 },
        { id: 5, quantity: 1 },
      ],
    };

    saveCart(cart);

    expect(loadCart()).toEqual(cart);
  });
});
