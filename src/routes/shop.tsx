import { createFileRoute } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/ProductCard";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categories, categoryName, type CategoryId } from "@/data/products";
import {
  filterProducts,
  parseShopSearch,
  priceBands,
  sortOptions,
  type PriceBand,
  type ShopSearch,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { fetchProducts } from "@/services/catalog";

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => parseShopSearch(search),
  loader: () => fetchProducts(),
  head: () => ({
    meta: [
      { title: "Shop all furniture — FurnishFusion" },
      {
        name: "description",
        content:
          "Browse sofas, chairs, beds, tables, wardrobes and lighting. Search, filter by category and price, and sort to find your piece.",
      },
      { property: "og:title", content: "Shop all furniture — FurnishFusion" },
      {
        property: "og:description",
        content: "Browse premium furniture by category and price.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

type Patch = { [Key in keyof ShopSearch]?: ShopSearch[Key] | undefined };

const chip =
  "cursor-pointer rounded-full border px-4 py-2 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOff = "border-border bg-card text-foreground hover:bg-secondary";

function isBandActive(band: PriceBand, search: ShopSearch): boolean {
  return search.min === band.min && search.max === band.max && (band.min !== undefined || band.max !== undefined);
}

function Filters({ search, update }: { search: ShopSearch; update: (patch: Patch) => void }) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm font-semibold uppercase tracking-widest">Category</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!search.category}
            onClick={() => update({ category: undefined })}
            className={cn(chip, search.category ? chipOff : chipOn)}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={search.category === category.id}
              onClick={() =>
                update({ category: search.category === category.id ? undefined : category.id })
              }
              className={cn(chip, search.category === category.id ? chipOn : chipOff)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold uppercase tracking-widest">Price</legend>
        <div className="mt-4 flex flex-col items-start gap-2">
          {priceBands.map((band) => {
            const active = isBandActive(band, search);
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  update(active ? { min: undefined, max: undefined } : { min: band.min, max: band.max })
                }
                className={cn(chip, active ? chipOn : chipOff)}
              >
                {band.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

function ShopPage() {
  const products = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [term, setTerm] = useState(search.q ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Keep the box in step when the search changes elsewhere (header search, back button).
  useEffect(() => {
    setTerm(search.q ?? "");
  }, [search.q]);

  const results = useMemo(() => filterProducts(products, search), [products, search]);

  function update(patch: Patch) {
    const merged: Record<string, unknown> = { ...search, ...patch };
    void navigate({ to: ".", search: parseShopSearch(merged), replace: true, resetScroll: false });
  }

  const activeBand = priceBands.find((band) => isBandActive(band, search));
  const activeCategory: CategoryId | undefined = search.category;
  const hasFilters = Boolean(search.q || activeCategory || search.min || search.max);
  const heading = activeCategory ? categoryName(activeCategory) : "All furniture";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">The collection</p>
        <h1 className="mt-3 text-5xl sm:text-6xl">{heading}</h1>
        <p className="mt-4 text-muted-foreground">
          Considered pieces for every room, in natural wood and soft neutral tones.
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28">
            <Filters search={search} update={update} />
          </div>
        </aside>

        <div>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={term}
                maxLength={80}
                onChange={(event) => {
                  setTerm(event.target.value);
                  update({ q: event.target.value });
                }}
                placeholder="Search by name, material or colour"
                className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-base outline-hidden transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
              />
            </label>
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-12 rounded-full px-5 lg:hidden">
                  <SlidersHorizontal /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 overflow-y-auto bg-background">
                <SheetHeader>
                  <SheetTitle className="text-left font-display text-2xl">Filters</SheetTitle>
                </SheetHeader>
                <div className="pt-6">
                  <Filters search={search} update={update} />
                  <Button className="mt-8 h-12 w-full rounded-full" onClick={() => setFiltersOpen(false)}>
                    Show {results.length} {results.length === 1 ? "piece" : "pieces"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <label className="block">
              <span className="sr-only">Sort by</span>
              <select
                value={search.sort ?? "featured"}
                onChange={(event) => update({ sort: parseShopSearch({ sort: event.target.value }).sort })}
                className="h-12 w-full cursor-pointer rounded-full border border-border bg-card px-5 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <p className="mr-2 text-muted-foreground" aria-live="polite" data-testid="result-count">
              {results.length} {results.length === 1 ? "piece" : "pieces"}
            </p>
            {search.q ? (
              <button type="button" onClick={() => update({ q: undefined })} className={cn(chip, chipOff, "inline-flex items-center gap-1.5 py-1.5")}>
                “{search.q.trim()}” <X className="size-3.5" />
              </button>
            ) : null}
            {activeCategory ? (
              <button type="button" onClick={() => update({ category: undefined })} className={cn(chip, chipOff, "inline-flex items-center gap-1.5 py-1.5")}>
                {categoryName(activeCategory)} <X className="size-3.5" />
              </button>
            ) : null}
            {activeBand ? (
              <button type="button" onClick={() => update({ min: undefined, max: undefined })} className={cn(chip, chipOff, "inline-flex items-center gap-1.5 py-1.5")}>
                {activeBand.label} <X className="size-3.5" />
              </button>
            ) : null}
            {hasFilters ? (
              <button
                type="button"
                onClick={() => update({ q: undefined, category: undefined, min: undefined, max: undefined })}
                className="cursor-pointer px-2 py-1.5 font-medium underline underline-offset-4 hover:text-wood"
              >
                Clear all
              </button>
            ) : null}
          </div>

          {results.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-border bg-card px-6 py-20 text-center">
              <h2 className="text-3xl">No pieces match yet</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different search, or clear your filters to see everything.
              </p>
              <Button
                className="mt-6 rounded-full px-6"
                onClick={() => update({ q: undefined, category: undefined, min: undefined, max: undefined })}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
