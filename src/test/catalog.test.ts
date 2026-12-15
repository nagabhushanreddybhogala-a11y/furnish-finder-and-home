import { describe, expect, it } from "vitest";

import { products } from "@/data/products";
import { filterProducts, parseShopSearch } from "@/lib/catalog";

describe("catalogue filters", () => {
  it("covers all six furniture categories", () => {
    const found = new Set(products.map((product) => product.category));
    expect([...found].sort()).toEqual(["beds", "chairs", "lighting", "sofas", "tables", "wardrobes"]);
  });

  it("filters by category", () => {
    const beds = filterProducts(products, { category: "beds" });
    expect(beds).toHaveLength(3);
    expect(beds.every((product) => product.category === "beds")).toBe(true);
  });

  it("searches by name and material", () => {
    expect(filterProducts(products, { q: "cane" }).map((p) => p.slug).sort()).toEqual([
      "ivory-cane-armoire",
      "kyoto-dining-chair",
    ]);
  });

  it("filters by price range", () => {
    const results = filterProducts(products, { min: 10000, max: 30000 });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.price >= 10000 && p.price <= 30000)).toBe(true);
  });

  it("sorts by price in both directions", () => {
    const up = filterProducts(products, { sort: "price-asc" }).map((p) => p.price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    const down = filterProducts(products, { sort: "price-desc" }).map((p) => p.price);
    expect(down[0]).toBe(124900);
  });

  it("ignores unknown or empty URL filters", () => {
    expect(parseShopSearch({ category: "boats", q: "  ", min: "abc", sort: "random" })).toEqual({});
    expect(parseShopSearch({ category: "sofas", max: "30000" })).toEqual({ category: "sofas", max: 30000 });
  });
});
