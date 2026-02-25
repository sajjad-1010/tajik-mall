"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/customer", label: "Home" },
  { href: "/customer/products", label: "Products" },
  { href: "/customer/checkout", label: "Checkout" },
  { href: "/customer/orders", label: "Orders" },
];

export function CustomerNav() {
  const pathname = usePathname();
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  return (
    <nav>
      <ul className="flex flex-wrap items-center gap-2">
        {items.map((item) => {
          const isActive =
            item.href === "/customer"
              ? normalizedPath === "/customer"
              : normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "border-[#6E675D] bg-[#6E675D] text-white shadow-sm"
                    : "border-transparent text-[#8D857A] hover:border-[#d6cebf] hover:bg-[#f5efe5]"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
