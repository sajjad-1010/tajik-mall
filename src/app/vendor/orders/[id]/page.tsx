import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { requireDashboardAccess } from "@/lib/access";
import { getOrdersForRole } from "@/lib/orders";
import { OrderStatus } from "@/lib/types";

const orderFlow: OrderStatus[] = ["pending", "accepted", "packed", "out_for_delivery", "delivered"];

export default async function VendorOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireDashboardAccess("vendor");
  const orders = await getOrdersForRole("vendor", user);
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        Order with id <strong>{id}</strong> was not found for this vendor context. {" "}
        <Link href="/vendor/orders" className="underline underline-offset-2">
          Back to orders
        </Link>
        .
      </section>
    );
  }

  const currentStep = orderFlow.indexOf(order.status);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Order Detail</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Order {order.id}</h1>
          <p className="mt-2 text-sm text-[#6b6459]">
            Customer {order.customerId} | Courier {order.courierId ?? "-"}
          </p>
        </div>
        <Link
          href="/vendor/orders"
          className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
        >
          Back to Orders
        </Link>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <article className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Fulfillment Timeline</h2>
          <div className="mt-4 grid gap-2 md:grid-cols-5">
            {orderFlow.map((step, index) => {
              const active = index <= currentStep;
              return (
                <div key={step} className="space-y-2">
                  <div className={`h-1 rounded-full ${active ? "bg-[#4f7a5f]" : "bg-[#e7dfd2]"}`} />
                  <p className={`text-xs ${active ? "font-semibold text-[#3d5f4a]" : "text-[#8b8377]"}`}>
                    {step.replaceAll("_", " ")}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-[#e5ddcf] bg-[#faf6ef] p-4">
            <p className="text-sm font-semibold text-[#2f2a23]">Current Status</p>
            <p className="mt-1 text-sm capitalize text-[#4f7a5f]">{order.status.replaceAll("_", " ")}</p>
            <p className="mt-2 text-xs text-[#7a7266]">Payment status: {order.paymentStatus}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
            >
              Accept Order
            </button>
            <button
              type="button"
              className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
            >
              Mark as Packed
            </button>
            <button
              type="button"
              className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
            >
              Handover to Courier
            </button>
          </div>
        </article>

        <article className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Order Snapshot</h2>
          <img
            src={order.productImageUrl}
            alt={order.productName}
            className="mt-4 h-48 w-full rounded-xl object-cover"
          />
          <p className="mt-3 text-lg font-semibold text-[#2f2a23]">{order.productName}</p>
          <p className="mt-1 text-sm text-[#6b6459]">Amount: {formatSomoni(order.amount)}</p>

          <div className="mt-4 space-y-2 rounded-xl border border-[#e5ddcf] bg-[#faf6ef] p-3 text-sm">
            <p className="text-[#6d665a]">Packed by: <strong className="text-[#2f2a23]">Vendor team</strong></p>
            <p className="text-[#6d665a]">Packaging mode: <strong className="text-[#2f2a23]">Standard secure</strong></p>
            <p className="text-[#6d665a]">Handoff SLA: <strong className="text-[#2f2a23]">Within 45 minutes</strong></p>
          </div>
        </article>
      </section>
    </div>
  );
}