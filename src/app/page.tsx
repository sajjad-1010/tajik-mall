import Link from "next/link";

import { LoginForm } from "@/components/login-form";
import { LogoutButton } from "@/components/logout-button";
import { getAccessContext } from "@/lib/access";
import { DashboardRole } from "@/lib/types";

const dashboardMeta: Record<DashboardRole, { href: string; title: string; description: string }> = {
  customer: {
    href: "/customer",
    title: "Customer",
    description: "Browse products, place orders, and track delivery progress.",
  },
  vendor: {
    href: "/vendor",
    title: "Vendor",
    description: "Manage incoming orders and prepare packages.",
  },
  courier: {
    href: "/courier",
    title: "Courier",
    description: "Handle delivery queue and update delivery status.",
  },
};

const testAccounts = [
  { role: "admin", email: "admin@tajikmall.com", password: "admin123" },
  { role: "customer", email: "customer@tajikmall.com", password: "customer123" },
  { role: "vendor", email: "vendor@tajikmall.com", password: "vendor123" },
  { role: "courier", email: "courier@tajikmall.com", password: "courier123" },
];

export default async function Home() {
  const { user, dashboards } = await getAccessContext();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 p-8 md:p-12">
      <section className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-[#5f7b4e]">
          <span className="text-[#8D857A]">T</span>
          <span>ajik </span>
          <span className="text-[#8D857A]">M</span>
          <span>all</span>
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#6E675D] md:text-5xl">
          Access Control + Core MVP
        </h1>
        <p className="max-w-3xl text-[#8D857A]">
          The home page reads access rights from SQLite. Admin can access all three role
          dashboards and can use a dedicated role selector page.
        </p>
      </section>

      {!user ? (
        <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <LoginForm />
          <div className="rounded-xl border border-[#d7cfc2] bg-[#f8f4ed] p-5">
            <h2 className="text-xl font-semibold text-[#6E675D]">Test Accounts</h2>
            <p className="mt-2 text-sm text-[#8D857A]">
              Sign in with one of the seeded accounts.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-left text-[#8D857A]">
                  <tr>
                    <th className="px-2 py-2">Role</th>
                    <th className="px-2 py-2">Email</th>
                    <th className="px-2 py-2">Password</th>
                  </tr>
                </thead>
                <tbody>
                  {testAccounts.map((item) => (
                    <tr key={item.role} className="border-t border-[#e4dbcf] text-[#6E675D]">
                      <td className="px-2 py-2">{item.role}</td>
                      <td className="px-2 py-2">{item.email}</td>
                      <td className="px-2 py-2">{item.password}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d7cfc2] bg-[#f8f4ed] p-5">
            <div className="space-y-1">
              <p className="text-sm text-[#8D857A]">
                Signed in as <strong>{user.name}</strong> ({user.email})
              </p>
              <p className="text-sm text-[#8D857A]">
                System role: <strong>{user.role}</strong>
              </p>
              <p className="text-sm text-[#8D857A]">
                Accessible sections:{" "}
                <strong>{dashboards.length ? dashboards.join(", ") : "none"}</strong>
              </p>
            </div>
            <LogoutButton />
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            {dashboards.map((role) => {
              const meta = dashboardMeta[role];
              return (
                <Link
                  key={role}
                  href={meta.href}
                  className="rounded-xl border border-[#d7cfc2] bg-[#f8f4ed] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#b9af9f] hover:shadow-md"
                >
                  <h2 className="text-xl font-semibold text-[#6E675D]">{meta.title}</h2>
                  <p className="mt-2 text-sm text-[#8D857A]">{meta.description}</p>
                  <p className="mt-4 text-sm font-medium text-[#6E675D]">Open dashboard</p>
                </Link>
              );
            })}
          </section>

          {user.role === "admin" && (
            <section className="rounded-xl border border-[#d7cfc2] bg-[#f2ece3] p-5">
              <h3 className="text-base font-semibold text-[#6E675D]">Admin Role Switcher</h3>
              <p className="mt-2 text-sm text-[#8D857A]">
                Open this page to choose and test any role journey.
              </p>
              <Link
                href="/admin/role-selector"
                className="mt-4 inline-flex rounded-md bg-[#6E675D] px-3 py-2 text-sm font-semibold text-white"
              >
                Open role selector
              </Link>
            </section>
          )}
        </>
      )}

      <section className="rounded-xl border border-[#d7cfc2] bg-[#f8f4ed] p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#6E675D]">Health API</h3>
        <p className="mt-2 text-sm text-[#8D857A]">
          <code className="rounded bg-[#ece4d8] px-1 py-0.5 text-[#6E675D]">/api/health</code>
        </p>
      </section>
    </main>
  );
}
