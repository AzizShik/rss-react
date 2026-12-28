import { Provider } from 'react-redux';
import { Navigate, Route, BrowserRouter, Routes, useLocation } from 'react-router';
import { CartSummary } from './components/CartSummary';
import { Header } from './components/Header';
import { CartPage } from './pages/CartPage';
import { HomePage } from './pages/HomePage';
import { store } from './store/store';
import { ThemeProvider } from './theme/ThemeContext';

function SiteLayout() {
  const { pathname } = useLocation();
  const isCartPage = pathname === '/cart';

  return (
    <>
      <Header />
      <div className={isCartPage ? 'app-layout app-layout--single' : 'app-layout'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {!isCartPage && <CartSummary />}
      </div>
    </>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <SiteLayout />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}
