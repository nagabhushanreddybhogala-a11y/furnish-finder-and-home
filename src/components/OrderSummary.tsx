import type { ReactNode } from "react";

import { FREE_DELIVERY_THRESHOLD, type CartTotals } from "@/lib/cart";
import { formatINR } from "@/lib/format";

export function OrderSummary({
  totals,
  children,
  showItems = false,
}: {
  totals: Pick<CartTotals, "items" | "itemCount" | "subtotal" | "delivery" | "total">;
  children?: ReactNode;
  showItems?: boolean;
}) {
  const remaining = FREE_DELIVERY_THRESHOLD - totals.subtotal;
  return (
    <aside className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8" aria-label="Order summary">
      <h2 className="text-2xl">Order summary</h2>
      {showItems ? (
        <ul className="mt-5 space-y-4 border-b border-border pb-5">
          {totals.items.map((item) => (
            <li key={item.product.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <img
                src={item.product.image}
                alt=""
                width={96}
                height={120}
                loading="lazy"
                className="h-16 w-13 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.product.name}</p>
                <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
              </div>
              <p className="text-sm font-medium">{formatINR(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
      ) : null}
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            Subtotal ({totals.itemCount} {totals.itemCount === 1 ? "item" : "items"})
          </dt>
          <dd data-testid="summary-subtotal" className="font-medium">
            {formatINR(totals.subtotal)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Delivery</dt>
          <dd data-testid="summary-delivery" className="font-medium">
            {totals.delivery === 0 ? "Free" : formatINR(totals.delivery)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border pt-4 text-base">
          <dt className="font-semibold">Total</dt>
          <dd data-testid="summary-total" className="font-semibold">
            {formatINR(totals.total)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {remaining > 0 && totals.subtotal > 0
          ? `Add ${formatINR(remaining)} more for free delivery. Prices include all taxes.`
          : "Prices include all taxes."}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </aside>
  );
}
