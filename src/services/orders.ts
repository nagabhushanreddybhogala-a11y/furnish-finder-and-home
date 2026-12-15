// Mock order service backed by this browser's storage. Replace the bodies with calls to
// the real backend; the function signatures are what the rest of the app depends on.
import type { CartTotals } from "@/lib/cart";
import type { CheckoutValues } from "@/lib/validation";

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: "Confirmed";
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  customer: CheckoutValues;
}

const ORDERS_KEY = "furnishfusion.orders.v1";

function readOrders(): Order[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function newOrderId(): string {
  const stamp = Date.now().toString().slice(-6);
  const suffix = Math.floor(Math.random() * 90 + 10);
  return `FF-${stamp}${suffix}`;
}

export async function placeOrderRequest(input: {
  totals: CartTotals;
  customer: CheckoutValues;
}): Promise<Order> {
  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    status: "Confirmed",
    items: input.totals.items.map((item) => ({
      productId: item.product.id,
      slug: item.product.slug,
      name: item.product.name,
      image: item.product.image,
      price: item.product.price,
      quantity: item.quantity,
    })),
    subtotal: input.totals.subtotal,
    delivery: input.totals.delivery,
    total: input.totals.total,
    customer: { ...input.customer, email: input.customer.email.trim().toLowerCase() },
  };
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...readOrders()]));
  return order;
}

export async function fetchOrder(id: string): Promise<Order | null> {
  return readOrders().find((order) => order.id === id) ?? null;
}

export async function fetchOrdersForEmail(email: string): Promise<Order[]> {
  const target = email.trim().toLowerCase();
  return readOrders().filter((order) => order.customer.email === target);
}
