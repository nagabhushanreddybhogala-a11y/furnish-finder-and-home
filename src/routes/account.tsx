import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/auth-context";
import { formatDate, formatINR } from "@/lib/format";
import { profileSchema, type ProfileValues } from "@/lib/validation";
import type { User } from "@/services/auth";
import { fetchOrdersForEmail, type Order } from "@/services/orders";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My account — FurnishFusion" },
      { name: "description", content: "Manage your FurnishFusion profile and see your order history." },
      { property: "og:title", content: "My account — FurnishFusion" },
      { property: "og:description", content: "Manage your profile and see your order history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function ProfileForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone },
  });

  async function onSubmit(values: ProfileValues) {
    try {
      await updateProfile(values);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not save your profile.");
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      noValidate
      className="max-w-xl space-y-5 rounded-3xl border border-border bg-card p-6 sm:p-8"
    >
      <h2 className="text-2xl">Profile</h2>
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Email" type="email" value={user.email} readOnly disabled hint="Your email is used to sign in." />
      <TextField
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        maxLength={10}
        autoComplete="tel-national"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Button type="submit" disabled={isSubmitting} className="h-12 rounded-full px-7">
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

function OrderHistory({ email }: { email: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    let active = true;
    void fetchOrdersForEmail(email).then((found) => {
      if (active) setOrders(found);
    });
    return () => {
      active = false;
    };
  }, [email]);

  if (orders === null) return <p className="text-muted-foreground">Loading your orders…</p>;

  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-secondary text-wood">
          <Package className="size-6" />
        </span>
        <h2 className="mt-5 text-3xl">No orders yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">When you place an order, it will appear here.</p>
        <Button asChild className="mt-6 h-12 rounded-full px-7">
          <Link to="/shop">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="space-y-5">
      {orders.map((order) => (
        <li key={order.id} data-testid="order-card" className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Order</p>
              <h2 className="mt-1 font-sans text-lg font-semibold">{order.id}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="text-right">
              <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium">{order.status}</span>
              <p className="mt-2 text-lg font-semibold">{formatINR(order.total)}</p>
            </div>
          </div>
          <ul className="mt-5 flex flex-wrap gap-3 border-t border-border pt-5">
            {order.items.map((item) => (
              <li key={item.productId} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 pr-4">
                <img src={item.image} alt="" width={96} height={120} loading="lazy" className="h-16 w-13 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty {item.quantity} · {formatINR(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            to="/order-confirmation/$orderId"
            params={{ orderId: order.id }}
            className="mt-5 inline-block text-sm font-medium underline underline-offset-4 hover:text-wood"
          >
            View order details
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AccountPage() {
  const { user, hydrated, logout } = useAuth();
  const navigate = useNavigate();

  if (!hydrated) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-muted-foreground">Loading your account…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl">Sign in to your account</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          See your profile and order history once you are signed in.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-12 rounded-full px-7">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-full px-7">
            <Link to="/register">Create account</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-wood">My account</p>
          <h1 className="mt-3 truncate text-5xl sm:text-6xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 truncate text-muted-foreground">{user.email}</p>
        </div>
        <Button
          variant="outline"
          className="h-11 rounded-full px-5"
          onClick={() => {
            void logout().then(() => navigate({ to: "/" }));
          }}
        >
          <LogOut /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="orders" className="mt-10">
        <TabsList className="h-12 rounded-full bg-secondary p-1">
          <TabsTrigger value="orders" className="h-10 rounded-full px-6">
            Order history
          </TabsTrigger>
          <TabsTrigger value="profile" className="h-10 rounded-full px-6">
            Profile
          </TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="mt-8">
          <OrderHistory email={user.email} />
        </TabsContent>
        <TabsContent value="profile" className="mt-8">
          <ProfileForm key={user.email} user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
