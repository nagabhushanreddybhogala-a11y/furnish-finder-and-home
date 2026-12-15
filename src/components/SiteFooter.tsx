import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";
import { categories } from "@/data/products";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thoughtfully made furniture in natural materials, designed to bring a little more calm
            into every room of your home.
          </p>
        </div>
        <nav aria-label="Shop">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-foreground">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to="/shop" search={{ category: category.id }} className="transition-colors hover:text-foreground">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-foreground">Account</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/account" className="transition-colors hover:text-foreground">
                My account
              </Link>
            </li>
            <li>
              <Link to="/cart" className="transition-colors hover:text-foreground">
                Cart
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition-colors hover:text-foreground">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition-colors hover:text-foreground">
                Create account
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          © 2026 FurnishFusion. All prices in INR, inclusive of taxes.
        </p>
      </div>
    </footer>
  );
}
