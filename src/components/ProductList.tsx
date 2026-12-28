import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts } from '../store/productsSlice';
import { selectProducts } from '../store/selectors';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector((state) => state.products.status);
  const error = useAppSelector((state) => state.products.error);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [dispatch, status]);

  if (status === 'loading') {
    return <p className="product-list__message">Loading products…</p>;
  }

  if (status === 'failed') {
    return (
      <p className="product-list__message product-list__message--error" role="alert">
        {error ?? 'Failed to load products'}
      </p>
    );
  }

  if (status === 'succeeded' && products.length === 0) {
    return <p className="product-list__message">No products found</p>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
