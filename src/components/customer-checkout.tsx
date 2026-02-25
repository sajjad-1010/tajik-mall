"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { clearCustomerCart, readCustomerCart } from "@/lib/customer-cart";
import { Address, AppRole, PaymentStatus, Product } from "@/lib/types";

type CatalogResponse = {
  role: "customer";
  userId: string;
  actorRole: AppRole;
  customerId: string;
  products: Product[];
  addresses: Address[];
  error?: string;
};

type CreateOrderResponse = {
  message?: string;
  error?: string;
};

const paymentOptions: Array<{ value: PaymentStatus; label: string; hint: string }> = [
  { value: "mock_paid", label: "Card - Successful", hint: "Creates order and continues flow" },
  { value: "mock_failed", label: "Card - Failed", hint: "Shows payment failure state" },
];

export function CustomerCheckout() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("mock_paid");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/customer/catalog", { cache: "no-store" });
        const payload = (await response.json()) as CatalogResponse;
        if (!response.ok) {
          throw new Error(payload.error || "Failed to load checkout data.");
        }
        setCatalog(payload);
        const localCart = readCustomerCart();
        setCart(localCart);
        if (payload.addresses.length > 0) {
          setSelectedAddress(payload.addresses[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const cartItems = useMemo(() => {
    if (!catalog) return [];
    const map = new Map(catalog.products.map((product) => [product.id, product]));
    return Object.entries(cart)
      .map(([productId, quantity]) => ({ product: map.get(productId), quantity }))
      .filter((item): item is { product: Product; quantity: number } => Boolean(item.product && item.quantity > 0));
  }, [catalog, cart]);

  const summary = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = cartItems.length > 0 ? 12 : 0;
    const discount = paymentStatus === "mock_paid" ? 0 : 0;
    return {
      subtotal,
      shipping,
      discount,
      total: subtotal + shipping - discount,
    };
  }, [cartItems, paymentStatus]);

  async function submitOrder() {
    setError(null);
    if (!catalog) return;
    if (!selectedAddress) {
      setError("Please select a shipping address.");
      return;
    }
    if (cartItems.length === 0) {
      setError("Your cart is empty. Add products first.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/customer/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddress,
          paymentStatus,
          items: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const payload = (await response.json()) as CreateOrderResponse;
      if (!response.ok) {
        throw new Error(payload.error || "Order creation failed.");
      }

      clearCustomerCart();
      router.push("/customer/orders");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-6 text-[#5f584d]">
        Loading checkout...
      </section>
    );
  }

  if (error && !catalog) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error}
      </section>
    );
  }

  if (!catalog) {
    return null;
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
        <div className="flex items-center gap-3 text-sm text-[#7c756a]">
          <Step label="Cart" active={false} />
          <span>{">"}</span>
          <Step label="Checkout" active />
          <span>{">"}</span>
          <Step label="Order Complete" active={false} />
        </div>
      </section>

      {cartItems.length === 0 ? (
        <section className="rounded-2xl border border-[#dfd8cd] bg-white p-10 text-center">
          <p className="text-2xl font-semibold text-[#2f2a23]">Your cart is empty</p>
          <p className="mt-2 text-sm text-[#71695d]">
            Select products first, then return to checkout.
          </p>
          <Link
            href="/customer/products"
            className="mt-4 inline-flex rounded-md bg-[#5f7b4e] px-4 py-2 text-sm font-semibold text-white"
          >
            Open Products
          </Link>
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <section className="space-y-4">
            {error && (
              <section className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </section>
            )}

            <article className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
              <h2 className="text-xl font-semibold text-[#2f2a23]">Shipping Address</h2>
              <p className="mt-1 text-sm text-[#736b5f]">Choose a saved address for delivery.</p>
              <select
                value={selectedAddress}
                onChange={(event) => setSelectedAddress(event.target.value)}
                className="mt-4 w-full rounded-xl border border-[#ddd4c7] bg-[#fbf8f2] px-4 py-3 text-sm text-[#3e392f] outline-none focus:border-[#b7ab98]"
              >
                {catalog.addresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.label} - {address.city} - {address.line1}
                  </option>
                ))}
              </select>
            </article>

            <article className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
              <h2 className="text-xl font-semibold text-[#2f2a23]">Payment Method (Mock)</h2>
              <p className="mt-1 text-sm text-[#736b5f]">
                Select a payment outcome for investor demo simulation.
              </p>
              <div className="mt-4 space-y-3">
                {paymentOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 ${
                      paymentStatus === option.value
                        ? "border-[#5f7b4e] bg-[#eef4e9]"
                        : "border-[#e3dbcf] bg-[#faf6ef]"
                    }`}
                  >
                    <span>
                      <span className="block font-medium text-[#393329]">{option.label}</span>
                      <span className="block text-xs text-[#766f63]">{option.hint}</span>
                    </span>
                    <input
                      type="radio"
                      name="paymentStatus"
                      value={option.value}
                      checked={paymentStatus === option.value}
                      onChange={() => setPaymentStatus(option.value)}
                    />
                  </label>
                ))}
              </div>
            </article>
          </section>

          <aside className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
            <h2 className="text-xl font-semibold text-[#2f2a23]">Order Summary</h2>
            <div className="mt-4 space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3 rounded-lg border border-[#e7e0d4] bg-[#fbf8f2] p-3"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.title}
                    className="h-14 w-14 rounded-md border border-[#e0d7c8] object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#3b352c]">{item.product.title}</p>
                    <p className="mt-1 text-xs text-[#7b7367]">
                      {item.quantity} x {formatSomoni(item.product.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#2e2a23]">
                    {formatSomoni(item.product.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-[#e4dccc] pt-4 text-sm text-[#5f584d]">
              <Row label="Subtotal" value={formatSomoni(summary.subtotal)} />
              <Row label="Shipping" value={formatSomoni(summary.shipping)} />
              <Row label="Discount" value={formatSomoni(summary.discount)} />
              <Row label="Total" value={formatSomoni(summary.total)} strong />
            </div>

            <button
              type="button"
              onClick={submitOrder}
              disabled={submitting}
              className="mt-5 w-full rounded-md bg-[#5f7b4e] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4f6b3f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Place Order"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

function Step(props: { label: string; active: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 ${
        props.active ? "bg-[#5f7b4e] text-white" : "bg-[#ece6db] text-[#726b5f]"
      }`}
    >
      {props.label}
    </span>
  );
}

function Row(props: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={props.strong ? "font-semibold text-[#2f2a23]" : ""}>{props.label}</span>
      <span className={props.strong ? "font-semibold text-[#2f2a23]" : ""}>{props.value}</span>
    </div>
  );
}
