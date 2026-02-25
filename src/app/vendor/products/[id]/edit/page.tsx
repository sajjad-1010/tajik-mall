import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { getVendorProductById } from "@/lib/vendor-mock";

export default async function VendorProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getVendorProductById(id);

  if (!product) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        Product with id <strong>{id}</strong> was not found in mock catalog. {" "}
        <Link href="/vendor/products" className="underline underline-offset-2">
          Go back to products
        </Link>
        .
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Products</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Edit Product</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          {product.title} ({product.sku})
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[320px_1fr]">
        <article className="rounded-2xl border border-[#ddd4c8] bg-white p-4">
          <img src={product.imageUrl} alt={product.title} className="h-56 w-full rounded-xl object-cover" />
          <div className="mt-3 space-y-1 text-sm">
            <p className="text-[#6d665a]">Price: <strong className="text-[#2f2a23]">{formatSomoni(product.price)}</strong></p>
            <p className="text-[#6d665a]">Stock: <strong className="text-[#2f2a23]">{product.stock}</strong></p>
            <p className="text-[#6d665a]">Last updated: <strong className="text-[#2f2a23]">{product.lastUpdated}</strong></p>
          </div>
        </article>

        <form className="space-y-4 rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Product Title" defaultValue={product.title} />
            <Field label="SKU" defaultValue={product.sku} />
            <Field label="Category" defaultValue={product.category} />
            <Field label="Price (TJS)" defaultValue={String(product.price)} />
            <Field label="Stock" defaultValue={String(product.stock)} />
            <Field label="Status" defaultValue={product.status} />
          </div>

          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wide text-[#857d71]">Description</span>
            <textarea
              rows={5}
              defaultValue="Editable product description placeholder for MVP front-end."
              className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none focus:border-[#bfb29e]"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
            >
              Save Changes (Mock)
            </button>
            <button
              type="button"
              className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
            >
              Archive Product
            </button>
            <Link
              href="/vendor/products"
              className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
            >
              Back to Products
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}

function Field(props: { label: string; defaultValue: string }) {
  return (
    <label className="space-y-1">
      <span className="text-xs uppercase tracking-wide text-[#857d71]">{props.label}</span>
      <input
        defaultValue={props.defaultValue}
        className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none focus:border-[#bfb29e]"
      />
    </label>
  );
}