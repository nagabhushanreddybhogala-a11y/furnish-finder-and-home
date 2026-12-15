import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight, Ruler, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Price } from "@/components/Price";
import { ProductCard } from "@/components/ProductCard";
import { QuantityStepper } from "@/components/QuantityStepper";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { categoryName } from "@/data/products";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fetchProductBySlug, fetchRelatedProducts } from "@/services/catalog";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const product = await fetchProductBySlug(params.slug);
    if (!product) throw notFound();
    return { product, related: await fetchRelatedProducts(product) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Product — FurnishFusion" }, { name: "robots", content: "noindex" }] };
    }
    const { product } = loaderData;
    const title = `${product.name} — FurnishFusion`;
    return {
      meta: [
        { title },
        { name: "description", content: product.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: product.summary },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const galleryLabels = ["Studio view", "In a room", "Close-up"];

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const { add } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Moving to another product keeps this component mounted, so start fresh.
  useEffect(() => {
    setActiveIndex(0);
    setQuantity(1);
  }, [product.id]);

  const activeImage = product.gallery[activeIndex] ?? product.image;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to="/shop" search={{ category: product.category }} className="hover:text-foreground">
          {categoryName(product.category)}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="grid gap-4 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
          <ul className="flex gap-3 sm:flex-col max-sm:order-2" aria-label="Product images">
            {product.gallery.map((image, index) => (
              <li key={image}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show image ${index + 1}: ${galleryLabels[index] ?? "Photo"}`}
                  aria-pressed={index === activeIndex}
                  className={cn(
                    "block cursor-pointer overflow-hidden rounded-2xl border-2 transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    index === activeIndex ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  <img
                    src={image}
                    alt=""
                    width={176}
                    height={220}
                    className="aspect-4/5 w-20 object-cover sm:w-full"
                  />
                </button>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-[2rem] bg-secondary">
            <img
              key={activeImage}
              src={activeImage}
              alt={`${product.name} — ${galleryLabels[activeIndex] ?? "photo"}`}
              width={960}
              height={1200}
              fetchPriority="high"
              data-testid="gallery-main"
              className="aspect-4/5 size-full animate-in fade-in object-cover duration-500"
            />
          </div>
        </div>

        <div className="lg:py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">
            {categoryName(product.category)}
          </p>
          <h1 className="mt-3 text-4xl text-balance sm:text-5xl">{product.name}</h1>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Star className="size-4 fill-wood text-wood" />
            <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
            <span>({product.reviews} reviews)</span>
          </p>
          <Price price={product.price} mrp={product.mrp} className="mt-5 flex text-3xl" />
          <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes</p>

          <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <QuantityStepper value={quantity} onChange={setQuantity} label={product.name} />
            <Button
              size="lg"
              className="h-13 flex-1 rounded-full px-8 text-base sm:flex-none"
              onClick={() => {
                add(product.id, quantity);
                toast.success(`${product.name} added to your cart`);
              }}
            >
              <ShoppingBag /> Add to Cart
            </Button>
          </div>
          <Link to="/cart" className="mt-4 inline-block text-sm font-medium underline underline-offset-4 hover:text-wood">
            View cart
          </Link>

          <dl className="mt-10 divide-y divide-border border-y border-border text-sm">
            {[
              ["Materials", product.materials],
              ["Dimensions", product.dimensions],
              ["Colour", product.colour],
            ].map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-4">
                <dt className="text-muted-foreground">{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3">
              <Truck className="size-4.5 shrink-0 text-wood" />
              Free delivery on orders above {formatINR(FREE_DELIVERY_THRESHOLD)}
            </li>
            <li className="flex items-center gap-3">
              <Ruler className="size-4.5 shrink-0 text-wood" />
              Assembled in your home by our team
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-4.5 shrink-0 text-wood" />
              Checked by hand before it ships
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <h2 className="text-4xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
