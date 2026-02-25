"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { formatSomoni } from "@/lib/currency";
import { readCustomerCart, writeCustomerCart } from "@/lib/customer-cart";
import { AppRole, Product } from "@/lib/types";

type CatalogResponse = {
  role: "customer";
  userId: string;
  actorRole: AppRole;
  customerId: string;
  products: Product[];
  error?: string;
};

type CategoryFilter = "all" | "food" | "home";

const categoryLabels: Record<CategoryFilter, string> = {
  all: "All Products",
  food: "Food",
  home: "Home",
};

export function CustomerProducts() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/customer/catalog", { cache: "no-store" });
        const payload = (await response.json()) as CatalogResponse;
        if (!response.ok) {
          throw new Error(payload.error || "Failed to load catalog.");
        }
        setCatalog(payload);
        setCart(readCustomerCart());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of catalog?.products ?? []) {
      map.set(product.id, product);
    }
    return map;
  }, [catalog?.products]);

  const selectedVendor = useMemo(() => {
    for (const [productId, quantity] of Object.entries(cart)) {
      if (quantity <= 0) continue;
      const product = productMap.get(productId);
      if (product) return product.vendorId;
    }
    return null;
  }, [cart, productMap]);

  const visibleProducts = useMemo(() => {
    const base = catalog?.products ?? [];
    return base.filter((product) => {
      const byCategory = category === "all" ? true : product.category === category;
      const bySearch =
        search.trim().length === 0 ||
        product.title.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || "").toLowerCase().includes(search.toLowerCase());
      return byCategory && bySearch;
    });
  }, [catalog?.products, category, search]);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0),
    [cart],
  );

  const cartTotal = useMemo(() => {
    let total = 0;
    for (const [productId, quantity] of Object.entries(cart)) {
      const product = productMap.get(productId);
      if (!product) continue;
      total += product.price * quantity;
    }
    return total;
  }, [cart, productMap]);

  function setQuantity(product: Product, nextValue: number) {
    setNotice(null);
    const safe = Math.max(0, Math.min(product.stock, Math.floor(nextValue)));
    if (safe > 0 && selectedVendor && selectedVendor !== product.vendorId) {
      setNotice("One order can include items from one vendor only in this MVP.");
      return;
    }

    const next = { ...cart, [product.id]: safe };
    if (safe === 0) {
      delete next[product.id];
    }
    setCart(next);
    writeCustomerCart(next);
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-[#dfd8cd] bg-white p-6 text-[#5f584d]">
        Loading products...
      </section>
    );
  }

  if (error || !catalog) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error || "Failed to load products."}
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-4 rounded-2xl border border-[#dfd8cd] bg-white p-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[#6f675c]">Categories</h3>
          <div className="mt-3 space-y-2">
            {(["all", "food", "home"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                  category === item
                    ? "border-[#5f7b4e] bg-[#eef4e9] text-[#36522b]"
                    : "border-[#e1d9cd] text-[#5f584d] hover:border-[#c7bcac]"
                }`}
              >
                {categoryLabels[item]}
                <span>{item === "all" ? catalog.products.length : catalog.products.filter((p) => p.category === item).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#e7dfd2] bg-[#faf6ef] p-3">
          <p className="text-sm font-semibold text-[#3b352d]">Cart Summary</p>
          <p className="mt-2 text-sm text-[#6f675c]">
            Items: <strong>{cartCount}</strong>
          </p>
          <p className="text-sm text-[#6f675c]">
            Total: <strong>{formatSomoni(cartTotal)}</strong>
          </p>
          <Link
            href="/customer/checkout"
            className="mt-3 inline-flex w-full items-center justify-center rounded-md bg-[#5f7b4e] px-3 py-2 text-sm font-semibold text-white"
          >
            Continue to Checkout
          </Link>
        </div>

        {notice && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
            {notice}
          </div>
        )}
      </aside>

      <section className="space-y-4">
        <article className="overflow-hidden rounded-2xl border border-[#dfd8cd] bg-white">
          <div className="relative h-64">
            <img
              src="/products/Premium%20Tajik%20Rice.jpg"
              alt="Customer hero banner"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f8f3ea]/90 via-[#f8f3ea]/40 to-transparent p-8">
              <p className="text-sm uppercase tracking-[0.2em] text-[#6f685c]">Seasonal Picks</p>
              <h2 className="mt-2 max-w-md text-4xl font-semibold leading-tight text-[#2f2a23]">
                Everything You Need for Your Home
              </h2>
              <p className="mt-3 max-w-md text-sm text-[#665f53]">
                Browse food and home products and build your order in minutes.
              </p>
              <Link
                href="/customer/checkout"
                className="mt-5 inline-flex rounded-md bg-[#5f7b4e] px-4 py-2 text-sm font-semibold text-white"
              >
                Go to Checkout
              </Link>
            </div>
          </div>
        </article>

        <div className="rounded-2xl border border-[#dfd8cd] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-[#2f2a23]">
              {categoryLabels[category]}
              <span className="ml-2 text-base font-medium text-[#7a7266]">({visibleProducts.length})</span>
            </h2>
            <div className="flex items-center gap-2 rounded-xl border border-[#ddd5ca] bg-[#faf7f1] px-3 py-2 text-sm text-[#70695f]">
              <span>Sort: Popularity</span>
            </div>
          </div>
          <div className="mt-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-[#ddd4c7] bg-[#fbf8f2] px-4 py-3 text-sm text-[#3e392f] outline-none placeholder:text-[#9a9388] focus:border-[#b7ab98]"
            />
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <section className="rounded-2xl border border-[#dfd8cd] bg-white p-10 text-center">
            <p className="text-3xl font-semibold text-[#2f2a23]">No Products Found</p>
            <p className="mt-2 text-sm text-[#6f675c]">
              Try changing your search term or category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
              className="mt-5 rounded-md bg-[#5f7b4e] px-4 py-2 text-sm font-semibold text-white"
            >
              Browse All Products
            </button>
          </section>
        ) : (
          <section className="grid gap-4 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <article key={product.id} className="overflow-hidden rounded-2xl border border-[#e1d8cc] bg-white shadow-sm">
                <div className="h-40 w-full overflow-hidden border-b border-[#ece4d7] bg-[#f6f1e8]">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#8c8478]">{product.category.toUpperCase()}</p>
                  <p className="mt-1 text-base font-semibold text-[#3b352d]">{product.title}</p>
                <p className="mt-3 text-sm text-[#726a5e]">{product.description}</p>
                <p className="mt-2 text-sm text-[#7d766a]">
                  Vendor: {product.vendorName} ({product.vendorId})
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-semibold text-[#2f2a23]">{formatSomoni(product.price)}</p>
                  <p className="text-xs text-[#827b70]">Stock: {product.stock}</p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    className="h-9 w-9 rounded-md border border-[#cdc3b4] text-[#544e43]"
                    onClick={() => setQuantity(product, (cart[product.id] ?? 0) - 1)}
                  >
                    -
                  </button>
                  <div className="flex h-9 min-w-14 items-center justify-center rounded-md border border-[#d4cab9] bg-[#faf6ef] px-3 text-sm font-semibold text-[#3e382f]">
                    {cart[product.id] ?? 0}
                  </div>
                  <button
                    type="button"
                    className="h-9 w-9 rounded-md border border-[#cdc3b4] text-[#544e43]"
                    onClick={() => setQuantity(product, (cart[product.id] ?? 0) + 1)}
                  >
                    +
                  </button>
                </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
    </div>
  );
}
