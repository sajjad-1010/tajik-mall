const CUSTOMER_CART_KEY = "tajik_mall_customer_cart_v1";

export type CustomerCart = Record<string, number>;

export function readCustomerCart(): CustomerCart {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(CUSTOMER_CART_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const safe: CustomerCart = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        safe[key] = Math.floor(value);
      }
    }
    return safe;
  } catch {
    return {};
  }
}

export function writeCustomerCart(cart: CustomerCart) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CUSTOMER_CART_KEY, JSON.stringify(cart));
}

export function clearCustomerCart() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(CUSTOMER_CART_KEY);
}
