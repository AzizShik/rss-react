import type { CartItem, CartState } from '../types';

export const CART_STORAGE_KEY = 'cart';

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'number' &&
    Number.isFinite(candidate.id) &&
    typeof candidate.quantity === 'number' &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0
  );
}

export function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);

    if (raw === null) {
      return { items: [] };
    }

    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return { items: [] };
    }

    const candidate = parsed as Record<string, unknown>;

    if (!Array.isArray(candidate.items)) {
      return { items: [] };
    }

    const validItems = candidate.items.filter(isValidCartItem).map((item) => ({
      id: item.id,
      quantity: item.quantity,
    }));

    return { items: validItems };
  } catch {
    return { items: [] };
  }
}

export function saveCart(cart: CartState): void {
  try {
    const payload: CartState = {
      items: cart.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      })),
    };

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or access errors so UI stays responsive.
  }
}
