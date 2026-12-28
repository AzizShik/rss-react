import { configureStore } from '@reduxjs/toolkit';
import type { CartState } from '../types';
import cartReducer from './cartSlice';
import { loadCart, saveCart } from './persistence';
import productsReducer from './productsSlice';

export function createStore(preloadedCart: CartState = loadCart()) {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      cart: preloadedCart,
    },
  });

  let previousCart = store.getState().cart;

  store.subscribe(() => {
    const currentCart = store.getState().cart;

    if (currentCart !== previousCart) {
      previousCart = currentCart;
      saveCart(currentCart);
    }
  });

  return store;
}

export const store = createStore();

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
