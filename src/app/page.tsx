import Link from "next/link";

const roles = [
  {
    href: "/customer",
    title: "Customer",
    description: "Create and track orders",
  },
  {
    href: "/vendor",
    title: "Vendor",
    description: "Manage incoming orders",
  },
  {
    href: "/courier",
    title: "Courier",
    description: "Handle delivery queue",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 p-8 md:p-12">
      <section className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Kala Tech</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
          Ecommerce MVP Foundation
        </h1>
        <p className="max-w-2xl text-slate-600">
          Frontend and backend are both ready in one Next.js project. Use one role dashboard
          below to start building your flow.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {roles.map((role) => (
          <Link
            key={role.href}
            href={role.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="text-xl font-semibold text-slate-900">{role.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{role.description}</p>
            <p className="mt-4 text-sm font-medium text-slate-800">Open dashboard</p>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">Health API</h3>
        <p className="mt-2 text-sm text-slate-600">
          Quick check endpoint:
          {" "}
          <code className="rounded bg-white px-1 py-0.5 text-slate-800">/api/health</code>
        </p>
      </section>
    </main>
  );
}
