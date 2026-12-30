import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CartItem } from '../types';

interface Cart {
  items: CartItem[];
  count: number;
  /** Change the quantity of one product. 0 removes it. */
  setQty: (productId: number, qty: number) => void;
  clear: () => void;
}

const KEY = 'shopnest_cart';
const CartContext = createContext<Cart>(null!);
export const useCart = () => useContext(CartContext);

/** The cart is kept in the browser. Price and stock are checked by the server at checkout. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => JSON.parse(localStorage.getItem(KEY) ?? '[]'));

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items]);

  function setQty(productId: number, qty: number) {
    setItems((current) => {
      const others = current.filter((i) => i.product_id !== productId);
      if (qty <= 0) return others;
      const exists = current.some((i) => i.product_id === productId);
      return exists
        ? current.map((i) => (i.product_id === productId ? { ...i, qty } : i))
        : [...others, { product_id: productId, qty }];
    });
  }

  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return <CartContext.Provider value={{ items, count, setQty, clear: () => setItems([]) }}>{children}</CartContext.Provider>;
}
