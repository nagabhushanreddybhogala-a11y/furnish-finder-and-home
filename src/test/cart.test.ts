import { describe, expect, it } from "vitest";

import { products } from "@/data/products";
import {
  DELIVERY_FEE,
  MAX_QUANTITY,
  addLine,
  computeTotals,
  removeLine,
  setLineQuantity,
} from "@/lib/cart";

const lamp = products.find((product) => product.slug === "dune-ceramic-table-lamp")!;
const sofa = products.find((product) => product.slug === "haven-3-seater-sofa")!;

describe("cart", () => {
  it("adds a product and merges repeat adds into one line", () => {
    const lines = addLine(addLine([], lamp.id), lamp.id, 2);
    expect(lines).toEqual([{ productId: lamp.id, quantity: 3 }]);
  });

  it("updates a quantity, caps it, and removes the line below one", () => {
    const lines = addLine([], lamp.id);
    expect(setLineQuantity(lines, lamp.id, 4)).toEqual([{ productId: lamp.id, quantity: 4 }]);
    expect(setLineQuantity(lines, lamp.id, 99)[0]?.quantity).toBe(MAX_QUANTITY);
    expect(setLineQuantity(lines, lamp.id, 0)).toEqual([]);
  });

  it("removes only the chosen product", () => {
    const lines = addLine(addLine([], lamp.id), sofa.id);
    expect(removeLine(lines, lamp.id)).toEqual([{ productId: sofa.id, quantity: 1 }]);
  });

  it("totals the order and charges delivery only on small orders", () => {
    const small = computeTotals([{ productId: lamp.id, quantity: 2 }], products);
    expect(small.subtotal).toBe(10980);
    expect(small.delivery).toBe(DELIVERY_FEE);
    expect(small.total).toBe(10980 + 1499);

    const large = computeTotals([{ productId: sofa.id, quantity: 1 }], products);
    expect(large.delivery).toBe(0);
    expect(large.total).toBe(64990);
  });
});
