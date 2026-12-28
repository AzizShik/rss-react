import { ProductList } from '../components/ProductList';

export function HomePage() {
  return (
    <main className="home-page">
      <h1 className="home-page__title">Mini-shop</h1>
      <ProductList />
    </main>
  );
}
