import { Link } from "@tanstack/react-router";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";

import { Price } from "@/components/Price";
import { useCart } from "@/context/cart-context";
import { categoryName, type Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-3xl bg-secondary">
        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="block aspect-4/5 focus-visible:outline-hidden"
          aria-label={product.name}
        >
          <img
            src={product.image}
            alt={product.name}
            width={960}
            height={1200}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <img
            src={product.hoverImage}
            alt=""
            width={960}
            height={1200}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </Link>
        {product.badge ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
            {product.badge}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => {
            add(product.id);
            toast.success(`${product.name} added to your cart`);
          }}
          aria-label={`Add ${product.name} to cart`}
          className="absolute bottom-3 right-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-card text-foreground shadow-soft transition-all duration-300 hover:bg-primary hover:text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <Plus className="size-5" />
        </button>
      </div>
      <div className="mt-4 flex min-w-0 flex-col gap-1 px-1">
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="uppercase tracking-widest">{categoryName(product.category)}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Star className="size-3.5 fill-wood text-wood" />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="truncate text-xl leading-snug">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:text-wood">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} mrp={product.mrp} className="text-sm" />
      </div>
    </article>
  );
}
