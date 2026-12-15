import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Logo } from "@/components/Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { categories } from "@/data/products";

const iconButton =
  "relative inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const navLink =
  "rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

function SearchForm({ onDone, className }: { onDone?: () => void; className?: string }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = term.trim();
    void navigate({ to: "/shop", search: q ? { q } : {} });
    setTerm("");
    onDone?.();
  }

  return (
    <form onSubmit={submit} role="search" className={className}>
      <label className="relative block">
        <span className="sr-only">Search furniture</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          maxLength={80}
          placeholder="Search furniture"
          className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm outline-hidden transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
    </form>
  );
}

export function SiteHeader() {
  const { itemCount, hydrated } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger className={`${iconButton} lg:hidden`} aria-label="Open menu">
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-80 bg-background">
            <SheetHeader>
              <SheetTitle className="text-left">
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <SearchForm onDone={() => setMenuOpen(false)} className="mt-6" />
            <nav className="-mx-3 mt-4 flex flex-col" aria-label="Mobile">
              <Link to="/" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary">
                Home
              </Link>
              <Link to="/shop" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary">
                Shop all
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to="/shop"
                  search={{ category: category.id }}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {category.name}
                </Link>
              ))}
              <Link
                to={user ? "/account" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-xl border-t border-border px-3 py-3 text-base font-medium hover:bg-secondary"
              >
                {user ? "My account" : "Sign in"}
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" aria-label="FurnishFusion home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="ml-6 hidden items-center lg:flex" aria-label="Main">
          <Link to="/shop" className={navLink}>
            Shop all
          </Link>
          {categories.map((category) => (
            <Link key={category.id} to="/shop" search={{ category: category.id }} className={navLink}>
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <SearchForm className="mr-2 hidden w-56 xl:block" />
          <Link to={user ? "/account" : "/login"} className={iconButton} aria-label={user ? "My account" : "Sign in"}>
            <User className="size-5" />
          </Link>
          <Link to="/cart" className={iconButton} aria-label="Cart" data-ready={hydrated}>
            <ShoppingBag className="size-5" />
            {hydrated && itemCount > 0 ? (
              <span
                data-testid="cart-count"
                className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-wood px-1.5 text-[11px] font-semibold leading-5 text-wood-foreground"
              >
                {itemCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>
    </header>
  );
}
