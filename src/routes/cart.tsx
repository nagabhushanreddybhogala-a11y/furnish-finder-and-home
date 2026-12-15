import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { OrderSummary } from "@/components/OrderSummary";
import { QuantityStepper } from "@/components/QuantityStepper";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { categoryName } from "@/data/products";
import { computeTotals } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { fetchProducts } from "@/services/catalog";

export const Route = createFileRoute("/cart")({
  loader: () => fetchProducts(),
  head: () => ({
    meta: [
      { title: "Your cart — FurnishFusion" },
      { name: "description", content: "Review the pieces in your cart, update quantities and check out." },
      { property: "og:title", content: "Your cart — FurnishFusion" },
      { property: "og:description", content: "Review the pieces in your cart and check out." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function CartPage() {
  const products = Route.useLoaderData();
  const { lines, hydrated, setQuantity, remove } = useCart();
  const totals = useMemo(() => computeTotals(lines, products), [lines, products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <h1 className="text-5xl sm:text-6xl">Your cart</h1>

      {!hydrated ? (
        <p className="mt-10 text-muted-foreground">Loading your cart…</p>
      ) : totals.items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border bg-card px-6 py-20 text-center">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-secondary text-wood">
            <ShoppingBag className="size-6" />
          </span>
          <h2 className="mt-5 text-3xl">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Find a piece you love and it will appear here.</p>
          <Button asChild className="mt-6 h-12 rounded-full px-7">
            <Link to="/shop">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <ul className="divide-y divide-border border-y border-border" aria-label="Cart items">
            {totals.items.map(({ product, quantity, lineTotal }) => (
              <li
                key={product.id}
                data-testid="cart-line"
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-6 sm:gap-6"
              >
                <Link
                  to="/products/$slug"
                  params={{ slug: product.slug }}
                  className="block overflow-hidden rounded-2xl bg-secondary"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    width={192}
                    height={240}
                    className="aspect-4/5 w-24 object-cover sm:w-32"
                  />
                </Link>
                <div className="flex min-w-0 flex-col">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        {categoryName(product.category)}
                      </p>
                      <h2 className="mt-1 truncate text-2xl">
                        <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:text-wood">
                          {product.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">{formatINR(product.price)} each</p>
                    </div>
                    <p className="text-base font-semibold" data-testid="line-total">
                      {formatINR(lineTotal)}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <QuantityStepper
                      value={quantity}
                      label={product.name}
                      onChange={(next) => setQuantity(product.id, next)}
                    />
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 className="size-4" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="lg:sticky lg:top-28">
            <OrderSummary totals={totals}>
              <Button asChild size="lg" className="h-13 w-full rounded-full text-base">
                <Link to="/checkout">
                  Proceed to checkout <ArrowRight />
                </Link>
              </Button>
              <Link
                to="/shop"
                className="mt-4 block text-center text-sm font-medium underline underline-offset-4 hover:text-wood"
              >
                Continue shopping
              </Link>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  );
}
