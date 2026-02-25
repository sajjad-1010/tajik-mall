"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/courier", label: "My Queue" },
  { href: "/courier/tasks", label: "Task Finder" },
];

export function CourierNav() {
  const pathname = usePathname();
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  return (
    <nav>
      <ul className="flex flex-wrap items-center gap-2">
        {items.map((item) => {
          const isActive =
            normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "border-[#6E675D] bg-[#6E675D] text-white shadow-sm"
                    : "border-transparent text-[#8D857A] hover:border-[#d2c8b9] hover:bg-[#f3ece2]"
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
