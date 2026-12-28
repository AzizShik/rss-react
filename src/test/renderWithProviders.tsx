import { render } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { fetchProducts } from '../store/productsSlice';
import { createStore, type AppStore } from '../store/store';
import { ThemeProvider } from '../theme/ThemeContext';
import type { CartState, Product } from '../types';

interface RenderWithProvidersOptions {
  preloadedCart?: CartState;
  preloadedProducts?: Product[];
  initialPath?: string;
}

type RenderWithProvidersResult = ReturnType<typeof render> & { store: AppStore };

/**
 * Renders UI with a fresh store, theme provider and memory router,
 * mirroring the real app composition in App.tsx.
 */
export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  const store = createStore(options.preloadedCart ?? { items: [] });

  if (options.preloadedProducts) {
    store.dispatch(fetchProducts.fulfilled(options.preloadedProducts, 'prefetched'));
  }

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ThemeProvider>
          <MemoryRouter initialEntries={[options.initialPath ?? '/']}>{children}</MemoryRouter>
        </ThemeProvider>
      </Provider>
    );
  }

  return Object.assign(render(ui, { wrapper: Wrapper }), { store });
}
