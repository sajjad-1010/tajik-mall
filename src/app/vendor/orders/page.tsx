import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { requireDashboardAccess } from "@/lib/access";
import { getOrdersForRole } from "@/lib/orders";

export default async function VendorOrdersPage() {
  const user = await requireDashboardAccess("vendor");
  const orders = await getOrdersForRole("vendor", user);

  const counts = {
    all: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    accepted: orders.filter((order) => order.status === "accepted").length,
    packed: orders.filter((order) => order.status === "packed").length,
    outForDelivery: orders.filter((order) => order.status === "out_for_delivery").length,
    delivered: orders.filter((order) => order.status === "delivered").length,
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Orders</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Order Processing Queue</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Track incoming orders and move them from accepted to packed and courier handoff.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-6">
        <CountCard label="All" value={counts.all} />
        <CountCard label="New" value={counts.pending} />
        <CountCard label="Accepted" value={counts.accepted} />
        <CountCard label="Packed" value={counts.packed} />
        <CountCard label="Out for Delivery" value={counts.outForDelivery} />
        <CountCard label="Delivered" value={counts.delivered} />
      </section>

      <section className="space-y-3">
        {orders.length === 0 ? (
          <article className="rounded-2xl border border-[#ddd4c8] bg-white p-8 text-sm text-[#6b6459]">
            No vendor orders are available yet.
          </article>
        ) : (
          orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-[#ddd4c8] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={order.productImageUrl} alt={order.productName} className="h-16 w-16 rounded-lg object-cover" />
                  <div>
                    <p className="font-semibold text-[#2f2a23]">{order.productName}</p>
                    <p className="text-xs text-[#7a7266]">
                      {order.id} | Customer {order.customerId} | Courier {order.courierId ?? "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-[#2f2a23]">{formatSomoni(order.amount)}</p>
                  <StatusBadge status={order.status} />
                  <Link
                    href={`/vendor/orders/${order.id}`}
                    className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-sm font-semibold text-[#5d5548]"
                  >
                    Open
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

function CountCard(props: { label: string; value: number }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-white px-3 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-2xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}

function StatusBadge(props: { status: string }) {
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