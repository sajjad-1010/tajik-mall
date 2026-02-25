import { vendorMockCampaigns } from "@/lib/vendor-mock";

export default function VendorCampaignsPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Marketing</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Campaign Planner</h1>
          <p className="mt-2 text-sm text-[#6b6459]">
            Campaign logic is mocked in MVP, but positions and KPI cards are ready.
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
        >
          New Campaign (Mock)
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {vendorMockCampaigns.map((campaign) => (
          <article key={campaign.id} className="rounded-2xl border border-[#ddd4c8] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#2f2a23]">{campaign.title}</h2>
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  campaign.status === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : campaign.status === "scheduled"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-100 text-slate-700"
                }`}
              >
                {campaign.status}
              </span>
            </div>

            <div className="mt-3 space-y-1 text-sm text-[#6b6459]">
              <p>Offer: <strong className="text-[#2f2a23]">{campaign.discountLabel}</strong></p>
              <p>Period: <strong className="text-[#2f2a23]">{campaign.period}</strong></p>
              <p>Channels: <strong className="text-[#2f2a23]">{campaign.channels}</strong></p>
              <p>Products: <strong className="text-[#2f2a23]">{campaign.targetedProducts}</strong></p>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-xs font-semibold text-[#5d5548]"
              >
                Edit
              </button>
              <button
                type="button"
                className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-3 py-2 text-xs font-semibold text-[#5d5548]"
              >
                Duplicate
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}