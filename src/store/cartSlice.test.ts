import { describe, expect, it } from 'vitest';
import type { CartState } from '../types';
import cartReducer, { add, remove, setQuantity } from './cartSlice';

describe('cartSlice add', () => {
  it('adds a new item with quantity 1', () => {
    const initialState: CartState = { items: [] };

    const nextState = cartReducer(initialState, add(1));

    expect(nextState).toEqual({
      items: [{ id: 1, quantity: 1 }],
    });
  });

  it('increments quantity when adding an existing item', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 2 }],
    };

    const nextState = cartReducer(initialState, add(1));

    expect(nextState).toEqual({
      items: [{ id: 1, quantity: 3 }],
    });
  });
});

describe('cartSlice remove', () => {
  it('removes an item regardless of its quantity', () => {
    const initialState: CartState = {
      items: [
        { id: 1, quantity: 5 },
        { id: 2, quantity: 1 },
      ],
    };

    const nextState = cartReducer(initialState, remove(1));

    expect(nextState).toEqual({
      items: [{ id: 2, quantity: 1 }],
    });
  });
});

describe('cartSlice setQuantity', () => {
  it('sets an absolute quantity for an existing item', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 1 }],
    };
    const nextState = cartReducer(initialState, setQuantity({ id: 1, quantity: 4 }));
    expect(nextState).toEqual({
      items: [{ id: 1, quantity: 4 }],
    });
  });
  it('removes an item when setQuantity receives 0', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 3 }],
    };

    const nextState = cartReducer(initialState, setQuantity({ id: 1, quantity: 0 }));

    expect(nextState).toEqual({ items: [] });
  });

  it('removes an item when setQuantity receives a negative number', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 3 }],
    };

    const nextState = cartReducer(initialState, setQuantity({ id: 1, quantity: -2 }));

    expect(nextState).toEqual({ items: [] });
  });

  it('does not change state when setQuantity targets an unknown id', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 2 }],
    };

    const nextState = cartReducer(initialState, setQuantity({ id: 999, quantity: 5 }));

    expect(nextState).toEqual(initialState);
  });

  it('does not change state when setQuantity receives a fractional number', () => {
    const initialState: CartState = {
      items: [{ id: 1, quantity: 2 }],
    };

    const nextState = cartReducer(initialState, setQuantity({ id: 1, quantity: 2.5 }));

    expect(nextState).toEqual(initialState);
  });
});
