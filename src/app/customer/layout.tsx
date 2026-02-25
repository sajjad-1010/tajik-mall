import Link from "next/link";

import { CustomerNav } from "@/components/customer-nav";
import { requireDashboardAccess } from "@/lib/access";

export default async function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireDashboardAccess("customer");

  return (
    <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
      <div className="mx-auto w-full max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6 shadow-[0_30px_80px_rgba(39,34,26,0.12)]">
        <header className="space-y-3 border-b border-[#e5dfd6] pb-4">
          <div className="flex items-center gap-4 rounded-2xl border border-[#e7e2d9] bg-white/90 px-5 py-3">
            <Link href="/customer" className="text-5xl font-extrabold tracking-tight text-[#5f7b4e]">
              <span className="text-[#6E675D]">T</span>
              <span>ajik </span>
              <span className="text-[#6E675D]">M</span>
              <span>all</span>
            </Link>

            <div className="hidden lg:block">
              <CustomerNav />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <label className="hidden min-w-60 items-center rounded-xl border border-[#ddd5ca] bg-[#fbf8f2] px-3 py-2 text-sm text-[#8D857A] md:flex">
                <span>Search products...</span>
              </label>
              <Link
                href="/customer/checkout"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#ddd5ca] bg-[#f7f3ec] text-xs font-semibold text-[#6E675D]"
              >
                P
              </Link>
              <Link
                href="/customer/orders"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#ddd5ca] bg-[#f7f3ec] text-xs font-semibold text-[#6E675D]"
              >
                O
              </Link>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f0ece5] text-sm font-semibold text-[#6E675D]">
                {user.name[0]}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="lg:hidden">
              <CustomerNav />
            </div>
            <p className="ml-auto text-xs text-[#8D857A]">
              Signed in as <strong>{user.email}</strong> ({user.role}) |{" "}
              <Link href="/" className="underline underline-offset-2">
                Role switcher
              </Link>
            </p>
          </div>
        </header>

        <section className="pt-6">{children}</section>
      </div>
    </main>
  );
}
