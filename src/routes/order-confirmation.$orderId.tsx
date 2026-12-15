import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatDate, formatINR } from "@/lib/format";
import { paymentMethods } from "@/lib/validation";
import { fetchOrder, type Order } from "@/services/orders";

export const Route = createFileRoute("/order-confirmation/$orderId")({
  head: () => ({
    meta: [
      { title: "Order confirmed — FurnishFusion" },
      { name: "description", content: "Thank you for your order. Here are your order details." },
      { property: "og:title", content: "Order confirmed — FurnishFusion" },
      { property: "og:description", content: "Thank you for your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { orderId } = Route.useParams();
  // undefined: still looking; null: no such order on this device.
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    void fetchOrder(orderId).then((found) => {
      if (active) setOrder(found);
    });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (order === undefined) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-muted-foreground">Loading your order…</p>;
  }

  if (order === null) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl">We couldn't find that order</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Check the order number, or look in your account's order history.
        </p>
        <Button asChild className="mt-6 h-12 rounded-full px-7">
          <Link to="/account">Go to my account</Link>
        </Button>
      </div>
    );
  }

  const { customer } = order;
  const payment = paymentMethods.find((method) => method.value === customer.paymentMethod)?.label ?? "—";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-secondary text-wood">
          <CheckCircle2 className="size-8" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-wood">Order confirmed</p>
        <h1 className="mt-3 text-5xl text-balance sm:text-6xl">Thank you, {customer.fullName.split(" ")[0]}</h1>
        <p className="mt-4 text-muted-foreground">
          Your order <span className="font-semibold text-foreground" data-testid="order-id">{order.id}</span> was
          placed on {formatDate(order.createdAt)}. We'll be in touch at {customer.email} to arrange delivery.
        </p>
      </div>

      <section className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl">What you ordered</h2>
        <ul className="mt-5 divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.productId} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4">
              <img src={item.image} alt="" width={96} height={120} className="h-20 w-16 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  Qty {item.quantity} · {formatINR(item.price)} each
                </p>
              </div>
              <p className="font-medium">{formatINR(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-2 space-y-3 border-t border-border pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium">{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd className="font-medium">{order.delivery === 0 ? "Free" : formatINR(order.delivery)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-4 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-semibold" data-testid="order-total">
              {formatINR(order.total)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-6 grid gap-6 rounded-3xl border border-border bg-card p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest">Delivering to</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{customer.fullName}</span>
            <br />
            {customer.addressLine1}
            {customer.addressLine2 ? (
              <>
                <br />
                {customer.addressLine2}
              </>
            ) : null}
            <br />
            {customer.city}, {customer.state} {customer.pincode}
            <br />
            +91 {customer.phone}
          </address>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest">Payment</h2>
          <p className="mt-3 text-sm text-muted-foreground">{payment}</p>
          {customer.notes ? (
            <>
              <h2 className="mt-5 font-sans text-sm font-semibold uppercase tracking-widest">Delivery notes</h2>
              <p className="mt-3 text-sm text-muted-foreground">{customer.notes}</p>
            </>
          ) : null}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button asChild className="h-12 rounded-full px-7">
          <Link to="/shop">Continue shopping</Link>
        </Button>
        <Button asChild variant="outline" className="h-12 rounded-full px-7">
          <Link to="/account">View my orders</Link>
        </Button>
      </div>
    </div>
  );
}
