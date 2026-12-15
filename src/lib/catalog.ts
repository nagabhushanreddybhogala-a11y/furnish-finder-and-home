import { isCategoryId, type CategoryId, type Product } from "@/data/products";

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
];

export interface PriceBand {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

export const priceBands: PriceBand[] = [
  { id: "under-10k", label: "Under ₹10,000", max: 10000 },
  { id: "10k-30k", label: "₹10,000 – ₹30,000", min: 10000, max: 30000 },
  { id: "30k-60k", label: "₹30,000 – ₹60,000", min: 30000, max: 60000 },
  { id: "over-60k", label: "Above ₹60,000", min: 60000 },
];

/** Catalogue filters, kept in the /shop URL. Every field is optional. */
export interface ShopSearch {
  q?: string;
  category?: CategoryId;
  min?: number;
  max?: number;
  sort?: SortKey;
}

function isSortKey(value: string): value is SortKey {
  return sortOptions.some((option) => option.value === value);
}

function positiveNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

/** Turns raw URL params into valid filters, dropping anything unknown or empty. */
export function parseShopSearch(raw: Record<string, unknown>): ShopSearch {
  const out: ShopSearch = {};
  const q = raw["q"];
  if (typeof q === "string" && q.trim() !== "") out.q = q.slice(0, 80);
  const category = raw["category"];
  if (typeof category === "string" && isCategoryId(category)) out.category = category;
  const min = positiveNumber(raw["min"]);
  if (min !== undefined) out.min = min;
  const max = positiveNumber(raw["max"]);
  if (max !== undefined) out.max = max;
  const sort = raw["sort"];
  if (typeof sort === "string" && isSortKey(sort) && sort !== "featured") out.sort = sort;
  return out;
}

export function filterProducts(products: Product[], search: ShopSearch): Product[] {
  const term = search.q?.trim().toLowerCase() ?? "";
  const { category, min, max } = search;
  const filtered = products.filter((product) => {
    if (category && product.category !== category) return false;
    if (min !== undefined && product.price < min) return false;
    if (max !== undefined && product.price > max) return false;
    if (term) {
      const haystack =
        `${product.name} ${product.category} ${product.summary} ${product.materials} ${product.colour}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  switch (search.sort ?? "featured") {
    case "price-asc":
      return filtered.sort((a, b) => a.price - b.price);
    case "price-desc":
      return filtered.sort((a, b) => b.price - a.price);
    case "rating":
      return filtered.sort((a, b) => b.rating - a.rating);
    case "newest":
      return filtered.sort((a, b) => b.addedOn.localeCompare(a.addedOn));
    default:
      return filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}
