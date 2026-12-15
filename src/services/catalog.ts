// Catalogue service. Pages call these functions only; swap the bodies for calls to the
// real backend API when it is ready and nothing else needs to change.
import { products, type Product } from "@/data/products";

export async function fetchProducts(): Promise<Product[]> {
  return products;
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  return products.find((product) => product.slug === slug) ?? null;
}

export async function fetchRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const sameCategory = products.filter(
    (candidate) => candidate.category === product.category && candidate.id !== product.id,
  );
  const others = products.filter(
    (candidate) => candidate.category !== product.category && candidate.featured,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
