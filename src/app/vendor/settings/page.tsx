export default function VendorSettingsPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Settings</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Store Configuration</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Configure store info, shipping policies, and support channels. Inputs are mock-ready.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="space-y-4 rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Store Profile</h2>
          <Field label="Store Name" defaultValue="Tajik Mall Home Goods" />
          <Field label="Support Email" defaultValue="vendor@tajikmall.com" />
          <Field label="Support Phone" defaultValue="+992 900 000 123" />
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wide text-[#857d71]">Store Description</span>
            <textarea
              rows={5}
              defaultValue="Household and pantry essentials with reliable same-day processing."
              className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none focus:border-[#bfb29e]"
            />
          </label>
        </article>

        <article className="space-y-4 rounded-2xl border border-[#ddd4c8] bg-white p-5">
          <h2 className="text-2xl font-semibold text-[#2f2a23]">Shipping & Policies</h2>
          <Field label="Handling Time" defaultValue="30 - 45 minutes" />
          <Field label="Delivery Radius" defaultValue="10 km" />
          <Field label="Return Window" defaultValue="7 days" />
          <div className="space-y-2 rounded-lg border border-[#e5ddcf] bg-[#faf6ef] p-3 text-sm text-[#5f584d]">
            <p>Enable cash on delivery</p>
            <p>Enable instant courier pickup</p>
            <p>Auto-accept paid orders</p>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <h2 className="text-2xl font-semibold text-[#2f2a23]">Save Changes</h2>
        <p className="mt-1 text-sm text-[#6b6459]">Buttons are decorative in MVP UI mode.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-md bg-[#4f7a5f] px-4 py-2 text-sm font-semibold text-white"
          >
            Save Settings (Mock)
          </button>
          <button
            type="button"
            className="rounded-md border border-[#d7cebf] bg-[#faf6ef] px-4 py-2 text-sm font-semibold text-[#5d5548]"
          >
            Reset
          </button>
        </div>
      </section>
    </div>
  );
}

function Field(props: { label: string; defaultValue: string }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs uppercase tracking-wide text-[#857d71]">{props.label}</span>
      <input
        defaultValue={props.defaultValue}
        className="w-full rounded-lg border border-[#ddd4c8] bg-[#faf6ef] px-3 py-2 text-sm text-[#2f2a23] outline-none focus:border-[#bfb29e]"
      />
    </label>
  );
}
