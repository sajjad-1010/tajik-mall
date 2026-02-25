import { formatSomoni } from "@/lib/currency";
import { vendorMockPayouts } from "@/lib/vendor-mock";

export default function VendorPayoutsPage() {
  const latest = vendorMockPayouts[0];
  const processing = vendorMockPayouts.find((item) => item.status === "processing");

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Finance</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Payout Center</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Settlement calculations are mocked for MVP demo, with realistic payout placement.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <StatCard label="Latest Net Payout" value={formatSomoni(latest?.netAmount ?? 0)} />
        <StatCard label="Processing Amount" value={formatSomoni(processing?.netAmount ?? 0)} />
        <StatCard
          label="Total Paid"
          value={formatSomoni(
            vendorMockPayouts
              .filter((item) => item.status === "paid")
              .reduce((sum, item) => sum + item.netAmount, 0),
          )}
        />
      </section>

      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <h2 className="text-2xl font-semibold text-[#2f2a23]">Payout History</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#e8dfd2] text-left text-[#7f776b]">
                <th className="px-2 py-2 font-semibold">Period</th>
                <th className="px-2 py-2 font-semibold">Gross Sales</th>
                <th className="px-2 py-2 font-semibold">Fees</th>
                <th className="px-2 py-2 font-semibold">Net</th>
                <th className="px-2 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {vendorMockPayouts.map((payout) => (
                <tr key={payout.id} className="border-b border-[#f0e8dc] text-[#3f392f]">
                  <td className="px-2 py-3">{payout.period}</td>
                  <td className="px-2 py-3">{formatSomoni(payout.grossSales)}</td>
                  <td className="px-2 py-3">{formatSomoni(payout.fees)}</td>
                  <td className="px-2 py-3 font-semibold">{formatSomoni(payout.netAmount)}</td>
                  <td className="px-2 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        payout.status === "paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {payout.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-2xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}