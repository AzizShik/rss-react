import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState, Product } from '../types';

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    add(state, action: PayloadAction<Product['id']>) {
      const existingItem = state.items.find((item) => item.id === action.payload);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ id: action.payload, quantity: 1 });
      }
    },

    remove(state, action: PayloadAction<Product['id']>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },

    setQuantity(state, action: PayloadAction<CartItem>) {
      const { id, quantity } = action.payload;

      if (!Number.isInteger(quantity)) {
        return;
      }

      const existingItem = state.items.find((item) => item.id === id);

      if (!existingItem) {
        return;
      }

      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        existingItem.quantity = quantity;
      }
    },
  },
});

export const { add, remove, setQuantity } = cartSlice.actions;
export default cartSlice.reducer;
