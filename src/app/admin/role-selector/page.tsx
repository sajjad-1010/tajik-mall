import Link from "next/link";

import { requireAdmin } from "@/lib/access";

const roleLinks = [
  {
    href: "/customer",
    title: "Customer View",
    description: "Customer journey for browsing, checkout, and order tracking.",
  },
  {
    href: "/vendor",
    title: "Vendor View",
    description: "Vendor journey for processing and preparing orders.",
  },
  {
    href: "/courier",
    title: "Courier View",
    description: "Courier journey for delivery workflow.",
  },
];

export default async function AdminRoleSelectorPage() {
  const admin = await requireAdmin();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 p-8 md:p-12">
      <header className="space-y-2">
        <Link href="/" className="text-sm text-slate-300 underline underline-offset-4">
          Back to home
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">Admin Role Selector</h1>
        <p className="text-slate-300">
          Signed in as <strong>{admin.email}</strong>. Choose any role flow to present the full
          marketplace journey.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {roleLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-slate-700 bg-slate-800/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-600 hover:shadow-md"
          >
            <h2 className="text-xl font-semibold text-slate-100">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{item.description}</p>
            <p className="mt-4 text-sm font-medium text-cyan-300">Open this role</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
