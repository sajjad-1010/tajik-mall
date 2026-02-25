"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { AppRole, Order, OrderMilestone, OrderStatus } from "@/lib/types";

type VendorOrdersResponse = {
  role: "vendor";
  userId: string;
  actorRole: AppRole;
  items: Order[];
  error?: string;
};

type PatchResponse = {
  message?: string;
  error?: string;
};

type FilterKey = "all" | OrderStatus;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "New" },
  { key: "accepted", label: "Accepted" },
  { key: "packed", label: "Packed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export function VendorDashboard() {
  const [data, setData] = useState<VendorOrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  async function loadOrders() {
    const response = await fetch("/api/vendor/orders", { cache: "no-store" });
    const payload = (await response.json()) as VendorOrdersResponse;
    if (!response.ok) {
      throw new Error(payload.error || "Failed to load vendor orders.");
    }
    setData(payload);
  }

  useEffect(() => {
    async function load() {
      try {
        await loadOrders();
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
      totalOrders: items.length,
      incoming: items.filter((order) => order.status === "pending").length,
      processing: items.filter((order) => order.status === "accepted" || order.status === "packed")
        .length,
      completedRevenue: items
        .filter((order) => order.status === "delivered")
        .reduce((sum, order) => sum + order.amount, 0),
    };
  }, [data?.items]);

  async function changeStatus(orderId: string, nextStatus: OrderStatus) {
    setError(null);
    setNotice(null);
    setUpdatingOrderId(orderId);

    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = (await response.json()) as PatchResponse;
      if (!response.ok) {
        throw new Error(payload.error || "Could not update order status.");
      }

      setNotice(payload.message || "Order status updated.");
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function confirmMilestone(orderId: string, milestone: OrderMilestone) {
    setError(null);
    setNotice(null);
    setUpdatingOrderId(orderId);

    try {
      const response = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone }),
      });
      const payload = (await response.json()) as PatchResponse;
      if (!response.ok) {
        throw new Error(payload.error || "Could not confirm order milestone.");
      }

      setNotice(payload.message || "Order milestone confirmed.");
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
        <div className="mx-auto max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6">
          Loading vendor operations...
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
              <p className="text-xs uppercase tracking-[0.2em] text-[#857d71]">Vendor Panel</p>
              <h1 className="mt-1 text-4xl font-semibold tracking-tight text-[#2f2a23]">
                Order Fulfillment Board
              </h1>
              <p className="mt-1 text-sm text-[#6f675c]">
                Actor role: <strong>{data.actorRole}</strong> | User ID: <strong>{data.userId}</strong>
              </p>
            </div>
            <Link href="/" className="text-sm text-[#5f584d] underline underline-offset-4">
              Back to role switcher
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <MetricCard label="Total Orders" value={String(metrics.totalOrders)} />
            <MetricCard label="New Orders" value={String(metrics.incoming)} />
            <MetricCard label="In Processing" value={String(metrics.processing)} />
            <MetricCard label="Delivered Revenue" value={formatSomoni(metrics.completedRevenue)} />
          </div>
        </header>

        {error && (
          <section className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </section>
        )}

        {notice && (
          <section className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {notice}
          </section>
        )}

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
              No orders found for this filter.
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
                        Order {order.id} | Customer {order.customerId} | Courier {order.courierId ?? "-"}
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

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {order.status === "pending" && (
                    <ActionButton
                      label="Accept Order"
                      disabled={updatingOrderId === order.id}
                      onClick={() => changeStatus(order.id, "accepted")}
                    />
                  )}
                  {order.status === "accepted" && (
                    <ActionButton
                      label="Mark as Packed"
                      disabled={updatingOrderId === order.id}
                      onClick={() => changeStatus(order.id, "packed")}
                    />
                  )}
                  {order.status === "packed" && (
                    <>
                      {!order.confirmations.vendorHandoverConfirmedAt ? (
                        <ActionButton
                          label="Handed to Courier (Vendor)"
                          disabled={updatingOrderId === order.id}
                          onClick={() => confirmMilestone(order.id, "vendor_handover")}
                        />
                      ) : (
                        <PassiveBadge label="Vendor handover confirmed" />
                      )}
                      {!order.confirmations.courierPickupConfirmedAt ? (
                        <PassiveBadge label="Waiting for courier pickup confirmation" />
                      ) : (
                        <PassiveBadge label="Courier confirmed pickup" />
                      )}
                    </>
                  )}
                  {order.status === "out_for_delivery" && (
                    <>
                      <PassiveBadge label="Courier is delivering this order" />
                      {order.confirmations.courierDropoffConfirmedAt ? (
                        <PassiveBadge label="Courier confirmed drop-off" />
                      ) : null}
                      {order.confirmations.customerReceivedConfirmedAt ? (
                        <PassiveBadge label="Customer confirmed receipt" />
                      ) : null}
                    </>
                  )}
                  {order.status === "delivered" && <PassiveBadge label="Completed" />}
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

function ActionButton(props: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className="rounded-md bg-[#5f7b4e] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#4f6b3f] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {props.disabled ? "Updating..." : props.label}
    </button>
  );
}

function PassiveBadge(props: { label: string }) {
  return (
    <span className="rounded-full border border-[#dfd8ca] bg-[#faf6ef] px-3 py-1 text-xs font-semibold text-[#666054]">
      {props.label}
    </span>
  );
}
