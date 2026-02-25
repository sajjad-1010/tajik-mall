import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { vendorMockProducts } from "@/lib/vendor-mock";

export default function VendorProductsPage() {
  const activeCount = vendorMockProducts.filter((product) => product.status === "active").length;
  const draftCount = vendorMockProducts.filter((product) => product.status === "draft").length;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Catalog</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Product Management</h1>
          <p className="mt-2 text-sm text-[#6b6459]">Manage product cards, pricing, and publish status.</p>
        </div>
        <Link
          href="/vendor/products/new"
          className="rounded-lg bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
        >
          Add New Product
        </Link>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <MetricCard label="Total Products" value={String(vendorMockProducts.length)} />
        <MetricCard label="Active Listings" value={String(activeCount)} />
        <MetricCard label="Draft Listings" value={String(draftCount)} />
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vendorMockProducts.map((product) => (
          <article key={product.id} className="overflow-hidden rounded-2xl border border-[#ddd4c8] bg-white shadow-sm">
            <div className="h-44 border-b border-[#ece3d6] bg-[#f4eee3]">
              <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-[#847c70]">{product.category}</p>
                  <h2 className="mt-1 text-lg font-semibold text-[#2f2a23]">{product.title}</h2>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    product.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {product.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#e5ddcf] bg-[#faf6ef] p-3 text-sm">
                <p className="text-[#6f675b]">Price</p>
                <p className="text-right font-semibold text-[#2f2a23]">{formatSomoni(product.price)}</p>
                <p className="text-[#6f675b]">Stock</p>
                <p className="text-right font-semibold text-[#2f2a23]">{product.stock}</p>
                <p className="text-[#6f675b]">SKU</p>
                <p className="text-right font-semibold text-[#2f2a23]">{product.sku}</p>
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/vendor/products/${product.id}/edit`}
                  className="inline-flex rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-sm font-semibold text-[#5d5548]"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="inline-flex rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-sm font-semibold text-[#5d5548]"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  className="inline-flex rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-sm font-semibold text-[#5d5548]"
                >
                  {product.status === "active" ? "Unpublish" : "Publish"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function MetricCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-2xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}