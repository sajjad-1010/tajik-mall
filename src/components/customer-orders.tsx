"use client";

import { useEffect, useMemo, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { AppRole, Order, OrderMilestone, OrderStatus } from "@/lib/types";

type OrdersResponse = {
  role: "customer";
  userId: string;
  actorRole: AppRole;
  customerId?: string;
  items: Order[];
  error?: string;
};

type FilterKey = "all" | OrderStatus;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "packed", label: "Packed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

const steps: OrderStatus[] = ["pending", "accepted", "packed", "out_for_delivery", "delivered"];

export function CustomerOrders() {
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  async function loadOrders() {
    const response = await fetch("/api/customer/orders", { cache: "no-store" });
    const payload = (await response.json()) as OrdersResponse;
    if (!response.ok) {
      throw new Error(payload.error || "Failed to load orders.");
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
      const payload = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Could not confirm receipt.");
      }
      setNotice(payload.message || "Confirmation submitted.");
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    if (activeFilter === "all") return items;
    return items.filter((order) => order.status === activeFilter);
  }, [activeFilter, data?.items]);

  if (loading) {
    return (
      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-6 text-[#5f584d]">
        Loading orders...
      </section>
    );
  }

  if (!data) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error || "Failed to load orders."}
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </section>
      ) : null}
      {notice ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {notice}
        </section>
      ) : null}

      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Order Tracking</h2>
          <p className="text-sm text-[#766f62]">
            Customer: <strong>{data.customerId || data.userId}</strong> | Total:{" "}
            <strong>{data.items.length}</strong>
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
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

      {filteredItems.length === 0 ? (
        <section className="rounded-2xl border border-[#dfd8cd] bg-white p-10 text-center">
          <p className="text-2xl font-semibold text-[#2f2a23]">No Orders in This Status</p>
          <p className="mt-2 text-sm text-[#766f62]">
            Try another status filter or place a new order from the products page.
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          {filteredItems.map((order) => (
            <article key={order.id} className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={order.productImageUrl}
                    alt={order.productName}
                    className="h-16 w-16 rounded-lg border border-[#e3dbcd] object-cover"
                  />
                  <div>
                    <p className="text-lg font-semibold text-[#2f2a23]">{order.productName}</p>
                    <p className="mt-1 text-xs text-[#7a7266]">
                      Order {order.id} | Vendor {order.vendorId} | Courier {order.courierId ?? "Unassigned"}
                    </p>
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
                {steps.map((step, index) => {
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
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e5dece] bg-[#faf6ef] px-3 py-2 text-sm">
                <p className="text-[#6b6459]">Payment: {order.paymentStatus}</p>
                <div className="flex items-center gap-2">
                  {(order.status === "out_for_delivery" || order.status === "delivered") &&
                  !order.confirmations.customerReceivedConfirmedAt ? (
                    <button
                      type="button"
                      disabled={updatingOrderId === order.id}
                      onClick={() => confirmMilestone(order.id, "customer_received")}
                      className="rounded-md bg-[#5f7b4e] px-3 py-1 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingOrderId === order.id ? "Updating..." : "Received (Customer)"}
                    </button>
                  ) : null}
                  {order.confirmations.customerReceivedConfirmedAt ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Customer confirmed receipt
                    </span>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

function stepIndex(status: OrderStatus) {
  const index = steps.indexOf(status);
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
