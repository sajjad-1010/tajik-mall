"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CourierNav } from "@/components/courier-nav";
import { formatSomoni } from "@/lib/currency";
import { AppRole, DeliveryLocation, Order, OrderStatus } from "@/lib/types";

type CourierResponse = {
  role: "courier";
  userId: string;
  actorRole: AppRole;
  items: Order[];
  error?: string;
};

type FilterKey = "all" | OrderStatus;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "packed", label: "Ready for Pickup" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export function CourierDashboard() {
  const [data, setData] = useState<CourierResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  async function loadDeliveries() {
    const response = await fetch("/api/courier/deliveries", { cache: "no-store" });
    const payload = (await response.json()) as CourierResponse;
    if (!response.ok) {
      throw new Error(payload.error || "Failed to load courier queue.");
    }
    setData(payload);
  }

  useEffect(() => {
    async function load() {
      try {
        await loadDeliveries();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const visibleOrders = useMemo(() => {
    const items = data?.items ?? [];
    if (activeFilter === "all") return items;
    return items.filter((order) => order.status === activeFilter);
  }, [activeFilter, data?.items]);

  const metrics = useMemo(() => {
    const items = data?.items ?? [];
    return {
      total: items.length,
      ready: items.filter((order) => order.status === "packed").length,
      onRoute: items.filter((order) => order.status === "out_for_delivery").length,
      delivered: items.filter((order) => order.status === "delivered").length,
    };
  }, [data?.items]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
        <div className="mx-auto max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6">
          Loading courier queue...
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
        <div className="mx-auto max-w-[1380px] rounded-[30px] border border-red-200 bg-red-50 p-6 text-red-700">
          {error}
        </div>
      </main>
    );
  }

  if (!data) return null;

  return (
    <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
      <div className="mx-auto w-full max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6 shadow-[0_30px_80px_rgba(39,34,26,0.12)]">
        <header className="space-y-4 border-b border-[#e5dfd6] pb-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#857d71]">Courier Panel</p>
              <h1 className="mt-1 text-4xl font-semibold tracking-tight text-[#2f2a23]">
                Delivery Queue
              </h1>
              <p className="mt-1 text-sm text-[#6f675c]">
                Actor role: <strong>{data.actorRole}</strong> | User ID: <strong>{data.userId}</strong>
              </p>
            </div>
            <div className="text-right">
              <Link href="/" className="text-sm text-[#5f584d] underline underline-offset-4">
                Back to role switcher
              </Link>
            </div>
          </div>
          <CourierNav />

          <div className="grid gap-3 md:grid-cols-4">
            <MetricCard label="Total Assigned" value={String(metrics.total)} />
            <MetricCard label="Ready Pickup" value={String(metrics.ready)} />
            <MetricCard label="On Route" value={String(metrics.onRoute)} />
            <MetricCard label="Delivered" value={String(metrics.delivered)} />
          </div>
        </header>

        {error && (
          <section className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </section>
        )}

        <section className="mt-4 rounded-xl border border-[#e1d9cc] bg-white p-3 text-sm text-[#5f584d]">
          For pickup/delivery confirmations, use
          {" "}
          <Link href="/courier/tasks" className="font-semibold underline underline-offset-2">
            Task Finder
          </Link>
          .
        </section>

        <section className="mt-5 rounded-2xl border border-[#dfd8cd] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                className={`rounded-full border px-3 py-1 text-sm transition ${
                  activeFilter === filter.key
                    ? "border-[#5f7b4e] bg-[#5f7b4e] text-white"
                    : "border-[#ded6ca] bg-[#faf6ef] text-[#615a4f]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5 space-y-3">
          {visibleOrders.length === 0 ? (
            <article className="rounded-2xl border border-[#dfd8cd] bg-white p-10 text-center text-[#6a6357]">
              No delivery tasks in this filter.
            </article>
          ) : (
            visibleOrders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={order.productImageUrl}
                      alt={order.productName}
                      className="h-16 w-16 rounded-lg border border-[#e3dbcd] object-cover"
                    />
                    <div className="space-y-1">
                      <p className="text-lg font-semibold text-[#2f2a23]">{order.productName}</p>
                      <p className="text-xs text-[#7a7266]">
                        Order {order.id} | Customer {order.customerId} | Vendor {order.vendorId}
                      </p>
                      <p className="text-xs text-[#7a7266]">Payment: {order.paymentStatus}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={order.status} />
                    <p className="mt-2 text-sm font-semibold text-[#2f2a23]">
                      {formatSomoni(order.amount)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 md:grid-cols-5">
                  {(["pending", "accepted", "packed", "out_for_delivery", "delivered"] as OrderStatus[]).map(
                    (step, index) => {
                      const active = stepIndex(order.status) >= index;
                      return (
                        <div key={step} className="space-y-2">
                          <div
                            className={`h-1 rounded-full ${
                              active ? "bg-[#5f7b4e]" : "bg-[#e8e0d2]"
                            }`}
                          />
                          <p
                            className={`text-xs ${
                              active ? "font-semibold text-[#445a38]" : "text-[#8b8377]"
                            }`}
                          >
                            {step.replaceAll("_", " ")}
                          </p>
                        </div>
                      );
                    },
                  )}
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <LocationCard title="Pickup Location (Sender)" location={order.pickupLocation} />
                  <LocationCard title="Drop-off Location (Receiver)" location={order.dropoffLocation} />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {order.status === "pending" || order.status === "accepted" ? (
                    <PassiveBadge label="Waiting for vendor packing" />
                  ) : null}
                  {order.status === "packed" && <PassiveBadge label="Go to Task Finder: Picked Up (Courier)" />}
                  {order.status === "out_for_delivery" && (
                    <PassiveBadge label="Go to Task Finder: Delivered to Customer (Courier)" />
                  )}
                  {order.status === "delivered" && <PassiveBadge label="Delivery completed" />}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

function MetricCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}

function stepIndex(status: OrderStatus) {
  const sequence: OrderStatus[] = ["pending", "accepted", "packed", "out_for_delivery", "delivered"];
  const index = sequence.indexOf(status);
  return index === -1 ? 0 : index;
}

function StatusBadge(props: { status: OrderStatus }) {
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

function PassiveBadge(props: { label: string }) {
  return (
    <span className="rounded-full border border-[#dfd8ca] bg-[#faf6ef] px-3 py-1 text-xs font-semibold text-[#666054]">
      {props.label}
    </span>
  );
}

function LocationCard(props: { title: string; location: DeliveryLocation | null }) {
  return (
    <section className="rounded-xl border border-[#e6dfd2] bg-[#fcfaf6] p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7d7569]">{props.title}</p>
      {props.location ? (
        <div className="mt-2 space-y-1 text-sm text-[#433d34]">
          <p className="font-semibold">{props.location.name}</p>
          <p>{props.location.line1}</p>
          <p>
            {props.location.city} | {props.location.postalCode}
          </p>
          <p>Phone: {props.location.phone}</p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-[#7d7569]">Location details are not set yet.</p>
      )}
    </section>
  );
}
