import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { requireDashboardAccess } from "@/lib/access";
import { getOrdersForRole } from "@/lib/orders";
import { vendorMockProducts } from "@/lib/vendor-mock";

const quickActions = [
  {
    href: "/vendor/products/new",
    title: "Add Product",
    description: "Create a new listing with price, stock, and category.",
  },
  {
    href: "/vendor/inventory",
    title: "Update Stock",
    description: "Handle low-stock items and inventory adjustments.",
  },
  {
    href: "/vendor/orders",
    title: "Process Orders",
    description: "Accept, pack, and hand over orders to couriers.",
  },
  {
    href: "/vendor/campaigns",
    title: "Run Campaigns",
    description: "Prepare discount campaigns for traffic moments.",
  },
];

export default async function VendorHomePage() {
  const user = await requireDashboardAccess("vendor");
  const orders = await getOrdersForRole("vendor", user);

  const activeProducts = vendorMockProducts.filter((product) => product.status === "active");
  const lowStock = activeProducts.filter((product) => product.stock > 0 && product.stock <= 25).length;
  const outOfStock = activeProducts.filter((product) => product.stock === 0).length;

  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const processingOrders = orders.filter(
    (order) => order.status === "accepted" || order.status === "packed",
  ).length;
  const deliveredRevenue = orders
    .filter((order) => order.status === "delivered")
    .reduce((sum, order) => sum + order.amount, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Seller Dashboard</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">
          Store Operations Overview
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#6b6459]">
          Track what matters for fulfillment and growth: inventory health, order processing speed,
          and campaign readiness.
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-5">
          <MetricCard label="Active Products" value={String(activeProducts.length)} />
          <MetricCard label="Low Stock" value={String(lowStock)} />
          <MetricCard label="Out of Stock" value={String(outOfStock)} />
          <MetricCard label="New Orders" value={String(pendingOrders)} />
          <MetricCard label="Processing" value={String(processingOrders)} />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <article className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#ebe2d6] pb-3">
            <h2 className="text-2xl font-semibold text-[#2f2a23]">Recent Vendor Orders</h2>
            <Link href="/vendor/orders" className="text-sm font-semibold text-[#4a6f57]">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {orders.length === 0 ? (
              <p className="rounded-xl border border-[#e5ddcf] bg-[#faf6ef] p-4 text-sm text-[#6c655a]">
                No orders assigned yet.
              </p>
            ) : (
              orders.slice(0, 4).map((order) => (
                <article
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5ddcf] bg-[#faf6ef] p-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={order.productImageUrl}
                      alt={order.productName}
                      className="h-14 w-14 rounded-lg border border-[#dfd7c9] object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#342f27]">{order.productName}</p>
                      <p className="text-xs text-[#7b7368]">
                        {order.id} | Customer {order.customerId}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#2f2a23]">{formatSomoni(order.amount)}</p>
                    <p className="text-xs capitalize text-[#5f7b4e]">{order.status.replaceAll("_", " ")}</p>
                  </div>
                </article>
              ))
            )}
          </div>
        </article>

        <article className="space-y-4 rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Quick Actions</h2>
          <div className="space-y-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="block rounded-xl border border-[#e5ddcf] bg-[#faf6ef] p-3 transition hover:border-[#cfc3b1]"
              >
                <p className="font-semibold text-[#2e2922]">{action.title}</p>
                <p className="mt-1 text-sm text-[#6b6459]">{action.description}</p>
              </Link>
            ))}
          </div>

          <div className="rounded-xl border border-[#dce7de] bg-[#edf5ef] p-4">
            <p className="text-sm font-semibold text-[#274232]">Delivered Revenue</p>
            <p className="mt-1 text-2xl font-semibold text-[#274232]">{formatSomoni(deliveredRevenue)}</p>
            <p className="mt-1 text-xs text-[#4a6655]">From delivered orders in current dataset.</p>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <h2 className="text-2xl font-semibold text-[#2f2a23]">Seller Flow Tracker</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <FlowStep label="1. Store Setup" state="done" />
          <FlowStep label="2. Product Listing" state="in_progress" />
          <FlowStep label="3. Order Fulfillment" state="in_progress" />
          <FlowStep label="4. Optimization" state="pending" />
        </div>
      </section>
    </div>
  );
}

function MetricCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-[#faf6ef] px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-2xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}

function FlowStep(props: { label: string; state: "done" | "in_progress" | "pending" }) {
  const palette =
    props.state === "done"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : props.state === "in_progress"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-slate-200 bg-slate-50 text-slate-700";

  return (
    <article className={`rounded-xl border p-3 ${palette}`}>
      <p className="text-sm font-semibold">{props.label}</p>
      <p className="mt-1 text-xs uppercase tracking-wide">{props.state.replaceAll("_", " ")}</p>
    </article>
  );
}