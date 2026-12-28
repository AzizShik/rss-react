import { remove, setQuantity } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectDetailedCartItems,
  selectItemCount,
  selectTotalPrice,
  type DetailedCartItem,
} from '../store/selectors';

function CartSummaryItem({ item }: { item: DetailedCartItem }) {
  const dispatch = useAppDispatch();
  const { product, quantity } = item;

  return (
    <li className="cart-summary__item">
      <div className="cart-summary__info">
        <span className="cart-summary__name">{product.title}</span>
        <span className="cart-summary__price">${product.price.toFixed(2)}</span>
      </div>

      <span className="cart-summary__line-total">${(product.price * quantity).toFixed(2)}</span>

      <div className="cart-summary__controls">
        <button
          className="cart-summary__quantity-button"
          type="button"
          aria-label={`Decrease quantity of ${product.title}`}
          onClick={() => dispatch(setQuantity({ id: product.id, quantity: quantity - 1 }))}
        >
          −
        </button>
        <span className="cart-summary__quantity">{quantity}</span>
        <button
          className="cart-summary__quantity-button"
          type="button"
          aria-label={`Increase quantity of ${product.title}`}
          onClick={() => dispatch(setQuantity({ id: product.id, quantity: quantity + 1 }))}
        >
          +
        </button>
        <button
          className="cart-summary__remove"
          type="button"
          aria-label={`Remove ${product.title} from cart`}
          onClick={() => dispatch(remove(product.id))}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

export function CartSummary() {
  const items = useAppSelector(selectDetailedCartItems);
  const itemCount = useAppSelector(selectItemCount);
  const totalPrice = useAppSelector(selectTotalPrice);

  return (
    <section className="cart-summary" aria-label="Cart summary">
      <h2 className="cart-summary__title">Cart summary</h2>

      {items.length === 0 ? (
        <p className="cart-summary__empty">Cart is empty</p>
      ) : (
        <>
          <ul className="cart-summary__list">
            {items.map((item) => (
              <CartSummaryItem key={item.product.id} item={item} />
            ))}
          </ul>

          <footer className="cart-summary__footer">
            <p className="cart-summary__footer-row">Items: {itemCount}</p>
            <p className="cart-summary__footer-row cart-summary__footer-row--total">
              Total: ${totalPrice.toFixed(2)}
            </p>
          </footer>
        </>
      )}
    </section>
  );
}
