import { vendorMockProducts } from "@/lib/vendor-mock";

export default function VendorInventoryPage() {
  const lowStockItems = vendorMockProducts.filter((product) => product.status === "active" && product.stock <= 25);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Inventory</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Stock Control Center</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Monitor available quantities and quickly prioritize low-stock products.
        </p>
      </section>

      <section className="rounded-2xl border border-[#e7dac8] bg-[#fff8ec] p-4">
        <p className="text-sm font-semibold text-[#7a5426]">Low Stock Alerts: {lowStockItems.length}</p>
        <p className="mt-1 text-xs text-[#8b6540]">
          Recommended: restock products below 25 units before weekend traffic peaks.
        </p>
      </section>

      <section className="space-y-3">
        {vendorMockProducts.map((product) => {
          const fill = Math.max(0, Math.min(100, Math.round((product.stock / 150) * 100)));
          const isLow = product.stock <= 25;
          return (
            <article key={product.id} className="rounded-2xl border border-[#ddd4c8] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={product.imageUrl} alt={product.title} className="h-14 w-14 rounded-lg object-cover" />
                  <div>
                    <p className="font-semibold text-[#2f2a23]">{product.title}</p>
                    <p className="text-xs text-[#7a7266]">{product.sku} | {product.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      isLow ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {product.stock} units
                  </span>
                  <button
                    type="button"
                    className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-xs font-semibold text-[#5d5548]"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-xs font-semibold text-[#5d5548]"
                  >
                    -10
                  </button>
                </div>
              </div>

              <div className="mt-3 h-2 rounded-full bg-[#ece3d6]">
                <div
                  className={`h-2 rounded-full ${isLow ? "bg-amber-500" : "bg-[#4f7a5f]"}`}
                  style={{ width: `${fill}%` }}
                />
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}