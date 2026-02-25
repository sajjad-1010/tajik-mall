import { vendorOnboardingChecklist } from "@/lib/vendor-mock";

const onboardingSteps = [
  {
    title: "Store Identity",
    description: "Set your store name, cover, and brand tone.",
    fields: ["Store name", "Store tagline", "Support phone"],
  },
  {
    title: "Business Verification",
    description: "Upload legal and tax data for payout approval.",
    fields: ["Owner legal name", "National business ID", "Verification document"],
  },
  {
    title: "Payout Setup",
    description: "Connect settlement account for weekly transfers.",
    fields: ["Bank name", "Account number", "Account holder"],
  },
  {
    title: "Shipping Rules",
    description: "Define handling time and courier handoff windows.",
    fields: ["Preparation SLA", "Pickup window", "Packaging notes"],
  },
];

export default function VendorOnboardingPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Seller Onboarding</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">
          Complete Your Store Setup
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#6b6459]">
          This setup page is UI-first for MVP. Save buttons are decorative for now, but the flow and
          data placement are ready for backend hookup.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {onboardingSteps.map((step) => (
            <article key={step.title} className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
              <h2 className="text-2xl font-semibold text-[#2f2a23]">{step.title}</h2>
              <p className="mt-1 text-sm text-[#6b6459]">{step.description}</p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {step.fields.map((field) => (
                  <label key={field} className="space-y-1">
                    <span className="text-xs uppercase tracking-wide text-[#857d71]">{field}</span>
                    <input
                      placeholder={`Enter ${field.toLowerCase()}`}
                      className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none placeholder:text-[#91897d] focus:border-[#bfb29e]"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="rounded-md bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
                >
                  Save Step (Mock)
                </button>
                <button
                  type="button"
                  className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
                >
                  Continue
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="space-y-4">
          <article className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
            <h2 className="text-xl font-semibold text-[#2f2a23]">Checklist Progress</h2>
            <div className="mt-3 space-y-2">
              {vendorOnboardingChecklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-[#e5ddcf] bg-[#faf6ef] px-3 py-2"
                >
                  <p className="text-sm text-[#2f2a23]">{item.title}</p>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      item.status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : item.status === "in_progress"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-[#dce7de] bg-[#edf5ef] p-5">
            <h2 className="text-xl font-semibold text-[#274232]">MVP Note</h2>
            <p className="mt-2 text-sm text-[#425d4c]">
              Attachments, verification API, and payout validation are intentionally mocked for demo
              speed.
            </p>
          </article>
        </aside>
      </section>
    </div>
  );
}