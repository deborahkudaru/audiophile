"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  ReactNode,
} from "react";
import toast from "react-hot-toast";
import {
  getCart,
  getServerCart,
  saveCart,
  subscribe,
  type CartItem,
} from "./cart-store";

export type { CartItem };

interface CartContextType {
  cart: CartItem[];
  /** False until the saved cart has been read, so pages don't claim it is empty. */
  ready: boolean;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const addToCart = (item: Omit<CartItem, "quantity">, quantity = 1) => {
  const cart = getCart();
  saveCart(
    cart.some((i) => i.id === item.id)
      ? cart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
        )
      : [...cart, { ...item, quantity }]
  );
};

const removeItem = (id: string) => {
  const item = getCart().find((i) => i.id === id);
  if (!item) return;
  saveCart(getCart().filter((i) => i.id !== id));
  toast.error(`Removed ${item.name} from cart`, { icon: "🗑️" });
};

const setQuantity = (id: string, quantity: number) => {
  if (quantity < 1) return removeItem(id);
  saveCart(getCart().map((i) => (i.id === id ? { ...i, quantity } : i)));
};

const clearCart = () => saveCart([]);

const never = () => () => {};

export function CartProvider({ children }: { children: ReactNode }) {
  const cart = useSyncExternalStore(subscribe, getCart, getServerCart);
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false
  );
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        ready,
        addToCart,
        setQuantity,
        removeItem,
        clearCart,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = (): CartContextType => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
