import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, ShieldCheck, Truck } from "lucide-react";

import { ProductCard } from "@/components/ProductCard";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { categories, siteImages } from "@/data/products";
import { formatINR } from "@/lib/format";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/cart";
import { fetchProducts } from "@/services/catalog";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: async () => {
    const products = await fetchProducts();
    return { popular: products.filter((product) => product.featured).slice(0, 8) };
  },
  head: () => ({
    meta: [
      { title: "FurnishFusion — Premium furniture for calm, modern homes" },
      {
        name: "description",
        content:
          "Premium minimalist furniture in natural wood and soft neutrals. Shop sofas, chairs, beds, tables, wardrobes and lighting.",
      },
      { property: "og:title", content: "FurnishFusion — Premium furniture for calm, modern homes" },
      {
        property: "og:description",
        content: "Premium minimalist furniture in natural wood and soft neutrals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const promises = [
  {
    icon: Truck,
    title: "Free delivery",
    text: `On orders above ${formatINR(FREE_DELIVERY_THRESHOLD)}, with white-glove assembly.`,
  },
  { icon: Leaf, title: "Natural materials", text: "Solid oak, ash, linen and stone, responsibly sourced." },
  { icon: ShieldCheck, title: "Made to last", text: "Every piece is built for everyday life, for years." },
];

function HomePage() {
  const { popular } = Route.useLoaderData();

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          src={siteImages.hero}
          alt="A sunlit living room with a cream sofa, oak coffee table and paper pendant lamp"
          width={1792}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/95 via-background/45 to-background/0 max-md:from-background/90 max-md:via-background/75 max-md:to-background/35" />
        <div className="mx-auto flex min-h-[min(80vh,46rem)] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">The 2026 collection</p>
            <h1 className="mt-5 text-5xl leading-[1.02] text-balance sm:text-6xl lg:text-7xl">
              Furniture that brings calm home.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Quietly beautiful pieces in solid wood, linen and stone — designed to be lived with, and
              loved for years.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-13 rounded-full px-8 text-base">
                <Link to="/shop">
                  Shop the collection <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-full bg-card/70 px-8 text-base">
                <Link to="/shop" search={{ category: "sofas" }}>
                  Explore sofas
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Why FurnishFusion" className="border-b border-border bg-card">
        <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-wood">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">Featured collections</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">Shop by room and mood</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-wood">
            View everything <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to="/shop"
                search={{ category: category.id }}
                className="group relative block overflow-hidden rounded-3xl bg-secondary"
              >
                <img
                  src={category.image}
                  alt={`${category.name} collection`}
                  width={960}
                  height={1200}
                  loading="lazy"
                  className="aspect-4/5 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 lg:aspect-4/3"
                />
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-primary/75 to-primary/0 p-4 pt-16 text-primary-foreground sm:p-6 sm:pt-20">
                  <h3 className="text-2xl sm:text-3xl">{category.name}</h3>
                  <p className="mt-0.5 text-sm opacity-90 max-sm:hidden">{category.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">Popular right now</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">Pieces our customers love</h2>
          </div>
          <Link to="/shop" search={{ sort: "rating" }} className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-wood">
            See top rated <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {popular.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] bg-primary text-primary-foreground lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] opacity-70">The Bedroom Edit</p>
            <h2 className="mt-4 text-4xl text-balance sm:text-5xl">Save up to 15% on beds and wardrobes</h2>
            <p className="mt-5 max-w-md leading-relaxed opacity-80">
              Solid oak frames, soft upholstered headboards and quiet storage — everything for a bedroom
              that helps you slow down.
            </p>
            <div className="mt-8">
              <Button asChild size="lg" variant="secondary" className="h-13 rounded-full px-8 text-base">
                <Link to="/shop" search={{ category: "beds" }}>
                  Shop beds <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <img
            src={siteImages.promoBedroom}
            alt="An oak platform bed dressed in cream linen"
            width={1200}
            height={900}
            loading="lazy"
            className="aspect-4/3 size-full object-cover"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-24 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <img
          src={siteImages.promoCraft}
          alt="A craftsman sanding the curved arm of an oak chair"
          width={1200}
          height={900}
          loading="lazy"
          className="aspect-4/3 w-full rounded-[2rem] object-cover"
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">Our craft</p>
          <h2 className="mt-3 text-4xl text-balance sm:text-5xl">Shaped by hand, finished with care</h2>
          <p className="mt-5 max-w-lg leading-relaxed text-muted-foreground">
            We work with small workshops that still cut, join and sand by hand. Natural oils bring out
            the grain, and every piece is checked before it leaves for your home.
          </p>
          <Button asChild variant="outline" size="lg" className="mt-8 h-13 rounded-full px-8 text-base">
            <Link to="/shop" search={{ category: "chairs" }}>
              Discover our chairs
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
