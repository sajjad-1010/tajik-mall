"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AppRole, Order } from "@/lib/types";

type RoleDashboardProps = {
  role: AppRole;
  title: string;
  endpoint: string;
};

type ApiResponse = {
  role: AppRole;
  userId: string;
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
          headers: {
            "x-role": role,
          },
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
        <Link href="/" className="text-sm text-slate-600 underline underline-offset-4">
          Back to role switcher
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-slate-600">
          API endpoint: <code className="rounded bg-slate-100 px-1 py-0.5">{endpoint}</code>
        </p>
      </header>

      {loading && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 text-slate-600">
          Loading data...
        </section>
      )}

      {error && (
        <section className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-700">
          {error}
        </section>
      )}

      {data && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700">
            User: <strong>{data.userId}</strong> | Items: <strong>{data.items.length}</strong>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left text-slate-700">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">Courier</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order.id} className="border-t border-slate-100 text-slate-800">
                    <td className="px-4 py-3">{order.id}</td>
                    <td className="px-4 py-3">{order.productName}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{order.customerId}</td>
                    <td className="px-4 py-3">{order.vendorId}</td>
                    <td className="px-4 py-3">{order.courierId}</td>
                    <td className="px-4 py-3">${order.amount}</td>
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
