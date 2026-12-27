import { createSelector } from '@reduxjs/toolkit';
import type { CartItem, Product } from '../types';
import type { RootState } from './store';

export const selectCartItems = (state: RootState): CartItem[] => state.cart.items;
export const selectProducts = (state: RootState): Product[] => state.products.items;

export const selectItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

export const selectTotalPrice = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products) => {
    const priceById = new Map<Product['id'], number>(
      products.map((product) => [product.id, product.price]),
    );

    return cartItems.reduce((total, item) => {
      const price = priceById.get(item.id) ?? 0;
      return total + price * item.quantity;
    }, 0);
  },
);
