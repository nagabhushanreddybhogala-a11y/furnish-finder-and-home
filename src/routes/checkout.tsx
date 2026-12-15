import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { OrderSummary } from "@/components/OrderSummary";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { TextField, fieldClass } from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { indianStates } from "@/data/india";
import { computeTotals } from "@/lib/cart";
import { checkoutSchema, paymentMethods, type CheckoutValues } from "@/lib/validation";
import { fetchProducts } from "@/services/catalog";
import { placeOrderRequest } from "@/services/orders";

export const Route = createFileRoute("/checkout")({
  loader: () => fetchProducts(),
  head: () => ({
    meta: [
      { title: "Checkout — FurnishFusion" },
      { name: "description", content: "Enter your contact and delivery details to place your order." },
      { property: "og:title", content: "Checkout — FurnishFusion" },
      { property: "og:description", content: "Enter your contact and delivery details to place your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function CheckoutPage() {
  const products = Route.useLoaderData();
  const navigate = useNavigate();
  const { lines, hydrated, clear } = useCart();
  const { user } = useAuth();
  const totals = useMemo(() => computeTotals(lines, products), [lines, products]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pincode: "",
      paymentMethod: "upi",
      notes: "",
    },
  });

  // Fill in what we know about a signed-in customer, without overwriting what they typed.
  useEffect(() => {
    if (!user) return;
    if (!getValues("fullName")) setValue("fullName", user.name);
    if (!getValues("email")) setValue("email", user.email);
    if (!getValues("phone")) setValue("phone", user.phone);
  }, [user, getValues, setValue]);

  async function onSubmit(values: CheckoutValues) {
    setSubmitError(null);
    if (totals.items.length === 0) {
      setSubmitError("Your cart is empty. Add a piece before checking out.");
      return;
    }
    try {
      const order = await placeOrderRequest({ totals, customer: values });
      setPlaced(true);
      clear();
      await navigate({ to: "/order-confirmation/$orderId", params: { orderId: order.id } });
    } catch {
      setSubmitError("We could not place your order. Please try again.");
    }
  }

  if (hydrated && totals.items.length === 0 && !placed) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl">Nothing to check out yet</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your cart is empty. Add a piece to continue.</p>
        <Button asChild className="mt-6 h-12 rounded-full px-7">
          <Link to="/shop">Browse the collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <h1 className="text-5xl sm:text-6xl">Checkout</h1>
      <form
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        noValidate
        className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start"
      >
        <div className="space-y-8">
          <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h2 className="text-2xl">Your details</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <TextField
                label="Full name"
                autoComplete="name"
                className="sm:col-span-2"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <TextField
                label="Mobile number"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                hint="10 digits, without +91"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h2 className="text-2xl">Delivery address</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <TextField
                label="House / flat number and street"
                autoComplete="address-line1"
                className="sm:col-span-2"
                error={errors.addressLine1?.message}
                {...register("addressLine1")}
              />
              <TextField
                label="Area or landmark (optional)"
                autoComplete="address-line2"
                className="sm:col-span-2"
                error={errors.addressLine2?.message}
                {...register("addressLine2")}
              />
              <TextField
                label="City"
                autoComplete="address-level2"
                error={errors.city?.message}
                {...register("city")}
              />
              <div className="space-y-1.5">
                <label htmlFor="checkout-state" className="block text-sm font-medium">
                  State
                </label>
                <select
                  id="checkout-state"
                  autoComplete="address-level1"
                  aria-invalid={errors.state ? true : undefined}
                  className={`${fieldClass} cursor-pointer`}
                  {...register("state")}
                >
                  <option value="">Select a state</option>
                  {indianStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                {errors.state ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.state.message}
                  </p>
                ) : null}
              </div>
              <TextField
                label="PIN code"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                error={errors.pincode?.message}
                {...register("pincode")}
              />
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="checkout-notes" className="block text-sm font-medium">
                  Delivery notes (optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={3}
                  maxLength={300}
                  placeholder="Floor, lift access, preferred time…"
                  className={`${fieldClass} h-auto py-3`}
                  {...register("notes")}
                />
                {errors.notes ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.notes.message}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h2 className="text-2xl">Payment</h2>
            <fieldset className="mt-6 grid gap-3 sm:grid-cols-3">
              <legend className="sr-only">Payment method</legend>
              {paymentMethods.map((method) => (
                <label
                  key={method.value}
                  className="cursor-pointer rounded-2xl border border-border p-4 transition-colors has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input type="radio" value={method.value} className="sr-only" {...register("paymentMethod")} />
                  <span className="block text-sm font-semibold">{method.label}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{method.hint}</span>
                </label>
              ))}
            </fieldset>
            {errors.paymentMethod ? (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {errors.paymentMethod.message}
              </p>
            ) : null}
            <p className="mt-4 text-xs text-muted-foreground">
              This is a preview store: no payment is taken when you place an order.
            </p>
          </section>
        </div>

        <div className="lg:sticky lg:top-28">
          <OrderSummary totals={totals} showItems>
            {submitError ? (
              <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {submitError}
              </p>
            ) : null}
            <Button type="submit" size="lg" disabled={isSubmitting || !hydrated} className="h-13 w-full rounded-full text-base">
              <Lock /> {isSubmitting ? "Placing order…" : "Place order"}
            </Button>
            <Link to="/cart" className="mt-4 block text-center text-sm font-medium underline underline-offset-4 hover:text-wood">
              Back to cart
            </Link>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
