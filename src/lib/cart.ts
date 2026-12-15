import type { Product } from "@/data/products";

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface CartTotals {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  delivery: number;
  total: number;
}

export const MAX_QUANTITY = 10;
export const FREE_DELIVERY_THRESHOLD = 25000;
export const DELIVERY_FEE = 1499;

function clampQuantity(quantity: number): number {
  return Math.max(1, Math.min(MAX_QUANTITY, Math.floor(quantity)));
}

export function addLine(lines: CartLine[], productId: string, quantity = 1): CartLine[] {
  if (lines.some((line) => line.productId === productId)) {
    return lines.map((line) =>
      line.productId === productId
        ? { ...line, quantity: clampQuantity(line.quantity + quantity) }
        : line,
    );
  }
  return [...lines, { productId, quantity: clampQuantity(quantity) }];
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

/** Sets a line's quantity; anything below 1 removes the line. */
export function setLineQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (quantity < 1) return removeLine(lines, productId);
  return lines.map((line) =>
    line.productId === productId ? { ...line, quantity: clampQuantity(quantity) } : line,
  );
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function computeTotals(lines: CartLine[], products: Product[]): CartTotals {
  const items: CartItem[] = [];
  for (const line of lines) {
    const product = products.find((candidate) => candidate.id === line.productId);
    if (product) {
      items.push({ product, quantity: line.quantity, lineTotal: product.price * line.quantity });
    }
  }
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    delivery,
    total: subtotal + delivery,
  };
}

/** Reads a saved cart defensively: anything malformed is dropped. */
export function parseStoredCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const lines: CartLine[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const productId = record["productId"];
    const quantity = record["quantity"];
    if (typeof productId === "string" && typeof quantity === "number" && quantity >= 1) {
      lines.push({ productId, quantity: clampQuantity(quantity) });
    }
  }
  return lines;
}
