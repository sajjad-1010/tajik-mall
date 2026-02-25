"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { AppRole, Order } from "@/lib/types";

type OrdersResponse = {
  role: "customer";
  userId: string;
  actorRole: AppRole;
  customerId?: string;
  items: Order[];
  error?: string;
};

const quickActions = [
  { href: "/customer/products", label: "Browse Products" },
  { href: "/customer/checkout", label: "Checkout" },
  { href: "/customer/orders", label: "Track Orders" },
];

export function CustomerOverview() {
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/customer/orders", { cache: "no-store" });
        const payload = (await response.json()) as OrdersResponse;
        if (!response.ok) {
          throw new Error(payload.error || "Failed to load customer overview.");
        }

        setData(payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const summary = useMemo(() => {
    const items = data?.items ?? [];
    const totalSpent = items.reduce((sum, order) => sum + order.amount, 0);
    const activeOrders = items.filter((order) => order.status !== "delivered").length;
    const deliveredOrders = items.filter((order) => order.status === "delivered").length;
    const pendingPayment = items.filter((order) => order.paymentStatus !== "mock_paid").length;
    return {
      totalSpent,
      activeOrders,
      deliveredOrders,
      pendingPayment,
    };
  }, [data?.items]);

  const wishlistPreview = useMemo(() => (data?.items ?? []).slice(0, 2), [data?.items]);

  if (loading) {
    return (
      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-6 text-[#5f584d]">
        Loading overview...
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error || "Failed to load overview."}
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.9fr_1fr]">
      <section className="space-y-5 rounded-2xl border border-[#dfd8cd] bg-white p-5">
        <header className="space-y-2">
          <h2 className="text-4xl font-semibold tracking-tight text-[#2b2721]">Welcome back</h2>
          <p className="text-sm text-[#6e6659]">
            This dashboard highlights your current shopping progress and recent orders.
          </p>
        </header>

        <div className="grid gap-3 md:grid-cols-4">
          <StatCard label="Total Spent" value={formatSomoni(summary.totalSpent)} />
          <StatCard label="Active Orders" value={String(summary.activeOrders)} />
          <StatCard label="Delivered Orders" value={String(summary.deliveredOrders)} />
          <StatCard label="Pending Payment" value={String(summary.pendingPayment)} />
        </div>

        <div className="rounded-xl border border-[#e6dfd3] bg-[#faf6ef] p-4">
          <h3 className="text-lg font-semibold text-[#2f2a23]">Recent Orders</h3>
          <div className="mt-3 space-y-3">
            {data.items.slice(0, 4).map((order) => (
              <article
                key={order.id}
                className="flex items-center justify-between rounded-lg border border-[#e4ddcf] bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={order.productImageUrl}
                    alt={order.productName}
                    className="h-14 w-14 rounded-md border border-[#e0d8ca] object-cover"
                  />
                  <div className="space-y-1">
                    <p className="font-medium text-[#2f2a23]">{order.productName}</p>
                    <p className="text-xs text-[#7a7365]">
                      {order.id} | Vendor {order.vendorId} | Courier {order.courierId ?? "Unassigned"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status={order.status} />
                  <p className="text-sm font-semibold text-[#2d2922]">{formatSomoni(order.amount)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
          <h3 className="text-lg font-semibold text-[#2f2a23]">Account</h3>
          <div className="mt-3 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-[#ecf1e8] text-lg font-semibold text-[#4d6841]">
              S
            </div>
            <div>
              <p className="font-semibold text-[#2f2a23]">Sarah James</p>
              <p className="text-xs text-[#7a7365]">Premium customer profile</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
          <h3 className="text-lg font-semibold text-[#2f2a23]">Quick Actions</h3>
          <div className="mt-4 space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between rounded-lg border border-[#ddd4c6] bg-[#faf6ef] px-3 py-2 text-sm text-[#4f493e] transition hover:border-[#bdb19d]"
              >
                {action.label}
                <span>{"->"}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
          <h3 className="text-lg font-semibold text-[#2f2a23]">Wish List Preview</h3>
          <div className="mt-3 space-y-2">
            {wishlistPreview.map((item) => (
              <article
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-[#e5ddcf] bg-[#faf6ef] p-2"
              >
                <img
                  src={item.productImageUrl}
                  alt={item.productName}
                  className="h-12 w-12 rounded-md object-cover"
                />
                <div>
                  <p className="text-sm font-medium text-[#3a342b]">{item.productName}</p>
                  <p className="text-xs text-[#70695d]">{formatSomoni(item.amount)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#dfd8cd] bg-gradient-to-br from-[#f9f6ef] to-[#efeadf] p-5">
          <h3 className="text-lg font-semibold text-[#2f2a23]">Presentation Mode</h3>
          <p className="mt-2 text-sm text-[#6e6659]">
            Use the Customer {"->"} Products {"->"} Checkout {"->"} Orders journey for live
            investor demos.
          </p>
        </section>
      </aside>
    </div>
  );
}

function StatCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-[#faf6ef] px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}

function StatusPill(props: { status: Order["status"] }) {
  const palette =
    props.status === "delivered"
      ? "bg-emerald-100 text-emerald-700"
      : props.status === "out_for_delivery"
        ? "bg-amber-100 text-amber-700"
        : props.status === "packed"
          ? "bg-blue-100 text-blue-700"
          : props.status === "accepted"
            ? "bg-indigo-100 text-indigo-700"
            : "bg-slate-100 text-slate-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${palette}`}>
      {props.status.replaceAll("_", " ")}
    </span>
  );
}
