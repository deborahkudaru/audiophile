export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category?: string;
  description?: string;
}

const KEY = "audiophile-cart";
const EMPTY: CartItem[] = [];

const isItem = (value: unknown): value is CartItem => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Number.isFinite(item.price) &&
    Number.isInteger(item.quantity) &&
    item.quantity! > 0 &&
    (item.image === undefined ||
      (typeof item.image === "string" && /^\/(?!\/)/.test(item.image)))
  );
};

// What the browser saved could be old, edited or cut short, so keep only real items.
export const parseCart = (saved: string | null): CartItem[] => {
  if (!saved) return EMPTY;
  try {
    const items: unknown = JSON.parse(saved);
    return Array.isArray(items) ? items.filter(isItem) : EMPTY;
  } catch {
    return EMPTY;
  }
};

let cart: CartItem[] | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

const load = () => {
  try {
    return parseCart(localStorage.getItem(KEY));
  } catch {
    return EMPTY; // storage is blocked
  }
};

export const getCart = () => (cart ??= load());
export const getServerCart = () => EMPTY;

export const saveCart = (next: CartItem[]) => {
  cart = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked or full: the cart still works until the page closes.
  }
  notify();
};

export const subscribe = (listener: () => void) => {
  // Another tab changed the cart.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    cart = parseCart(event.newValue);
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};
