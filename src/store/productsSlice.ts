import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Product, ProductsState } from '../types';

const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk<Product[], void>(
  'products/fetchProducts',
  async () => {
    const response = await fetch(PRODUCTS_API_URL);

    if (!response.ok) {
      throw new Error(`Failed to fetch products (HTTP ${response.status})`);
    }

    return (await response.json()) as Product[];
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Unknown error while fetching products';
      });
  },
});

export default productsSlice.reducer;
