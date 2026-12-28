import { CartSummary } from '../components/CartSummary';

export function CartPage() {
  return (
    <main className="cart-page">
      <h1 className="cart-page__title">Cart</h1>
      <CartSummary />
    </main>
  );
}
