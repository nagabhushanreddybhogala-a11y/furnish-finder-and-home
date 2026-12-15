import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  addLine,
  countItems,
  parseStoredCart,
  removeLine,
  setLineQuantity,
  type CartLine,
} from "@/lib/cart";

const STORAGE_KEY = "furnishfusion.cart.v1";

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  /** False until the saved cart has been read in the browser. */
  hydrated: boolean;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(parseStoredCart(JSON.parse(raw)));
    } catch {
      // A broken saved cart starts empty.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const add = useCallback((productId: string, quantity = 1) => {
    setLines((current) => addLine(current, productId, quantity));
  }, []);
  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) => setLineQuantity(current, productId, quantity));
  }, []);
  const remove = useCallback((productId: string) => {
    setLines((current) => removeLine(current, productId));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({ lines, itemCount: countItems(lines), hydrated, add, setQuantity, remove, clear }),
    [lines, hydrated, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
