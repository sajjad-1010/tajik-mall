import Link from "next/link";

export default function VendorProductCreatePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Products</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Add New Product</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Form is UI-ready for MVP and currently works as a mock entry workflow.
        </p>
      </section>

      <form className="space-y-4 rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Product Title" placeholder="Premium Saffron Tea (250g)" />
          <Field label="SKU" placeholder="KTC-FOOD-007" />
          <Field label="Category" placeholder="Food / Home" />
          <Field label="Price (TJS)" placeholder="75" />
          <Field label="Stock" placeholder="45" />
          <Field label="Image URL" placeholder="/products/your-file.jpg" />
        </div>

        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-wide text-[#857d71]">Description</span>
          <textarea
            rows={5}
            placeholder="Write product details, package size, and quality notes..."
            className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none placeholder:text-[#91897d] focus:border-[#bfb29e]"
          />
        </label>

        <div className="grid gap-3 md:grid-cols-3">
          <ToggleCard title="Active Listing" subtitle="Visible to customers" />
          <ToggleCard title="Free Shipping" subtitle="Promote conversion" />
          <ToggleCard title="Featured Badge" subtitle="Prioritize on homepage" />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-md bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
          >
            Save Product (Mock)
          </button>
          <button
            type="button"
            className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
          >
            Save as Draft
          </button>
          <Link
            href="/vendor/products"
            className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
          >
            Back to Products
          </Link>
        </div>
      </form>
    </div>
  );
}

function Field(props: { label: string; placeholder: string }) {
  return (
    <label className="space-y-1">
      <span className="text-xs uppercase tracking-wide text-[#857d71]">{props.label}</span>
      <input
        placeholder={props.placeholder}
        className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none placeholder:text-[#91897d] focus:border-[#bfb29e]"
      />
    </label>
  );
}

function ToggleCard(props: { title: string; subtitle: string }) {
  return (
    <article className="rounded-lg border border-[#e5ddcf] bg-[#faf6ef] p-3">
      <p className="text-sm font-semibold text-[#2f2a23]">{props.title}</p>
      <p className="mt-1 text-xs text-[#6b6459]">{props.subtitle}</p>
      <button
        type="button"
        className="mt-3 rounded-md border border-[#d7cebf] px-3 py-1 text-xs font-semibold text-[#5d5548]"
      >
        Toggle
      </button>
    </article>
  );
}