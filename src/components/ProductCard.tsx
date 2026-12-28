import { add } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="product-card">
      <img className="product-card__image" src={product.image} alt={product.title} />
      <h2 className="product-card__title">{product.title}</h2>
      <p className="product-card__category">{product.category}</p>
      <p className="product-card__price">${product.price.toFixed(2)}</p>
      <p className="product-card__rating">
        Rating: {product.rating.rate} ({product.rating.count})
      </p>
      <button
        className="product-card__button"
        type="button"
        aria-label={`Add ${product.title} to cart`}
        onClick={() => dispatch(add(product.id))}
      >
        Add to cart
      </button>
    </article>
  );
}
