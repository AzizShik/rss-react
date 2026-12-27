import { Provider } from 'react-redux';
import { Navigate, Route, BrowserRouter, Routes } from 'react-router';
import { Header } from './components/Header';
import { store } from './store/store';
import { ThemeProvider } from './theme/ThemeContext';

function HomePage() {
  return (
    <main>
      <h1>Mini-shop</h1>
      <p>Product list goes here.</p>
    </main>
  );
}

function CartPage() {
  return (
    <main>
      <h1>Cart</h1>
      <p>Cart page goes here.</p>
    </main>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <Header />
          <div className="app-layout">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <aside className="cart-flyout">
              <h2>Cart</h2>
              <p>Cart summary goes here.</p>
            </aside>
          </div>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}
