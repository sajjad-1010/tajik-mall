"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { AppRole, DashboardRole, Order } from "@/lib/types";

type RoleDashboardProps = {
  role: DashboardRole;
  title: string;
  endpoint: string;
};

type ApiResponse = {
  role: DashboardRole;
  userId: string;
  actorRole: AppRole;
  items: Order[];
  error?: string;
};

export function RoleDashboard({ role, title, endpoint }: RoleDashboardProps) {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch(endpoint, {
          cache: "no-store",
        });

        const payload = (await response.json()) as ApiResponse;
        if (!response.ok) {
          throw new Error(payload.error || "Request failed.");
        }

        setData(payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [endpoint, role]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 p-8 md:p-12">
      <header className="space-y-2">
        <Link href="/" className="text-sm text-slate-300 underline underline-offset-4">
          Back to role switcher
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">{title}</h1>
        <p className="text-slate-300">
          API endpoint: <code className="rounded bg-slate-700 px-1 py-0.5">{endpoint}</code>
        </p>
      </header>

      {loading && (
        <section className="rounded-xl border border-slate-700 bg-slate-800/85 p-5 text-slate-200">
          Loading data...
        </section>
      )}

      {error && (
        <section className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-700">
          {error}
        </section>
      )}

      {data && (
        <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800/85">
          <div className="border-b border-slate-700 bg-slate-800 px-5 py-4 text-sm text-slate-200">
            User: <strong>{data.userId}</strong> | Logged role: <strong>{data.actorRole}</strong> |
            Items: <strong>{data.items.length}</strong>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-700/70 text-left text-slate-200">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">Courier</th>
                  <th className="px-4 py-3">Amount (TJS)</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order.id} className="border-t border-slate-700 text-slate-100">
                    <td className="px-4 py-3">{order.id}</td>
                    <td className="px-4 py-3">{order.productName}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-700 px-2 py-1 text-xs font-medium text-slate-100">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-700 px-2 py-1 text-xs font-medium text-slate-100">
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">{order.customerId}</td>
                    <td className="px-4 py-3">{order.vendorId}</td>
                    <td className="px-4 py-3">{order.courierId ?? "-"}</td>
                    <td className="px-4 py-3">{formatSomoni(order.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
