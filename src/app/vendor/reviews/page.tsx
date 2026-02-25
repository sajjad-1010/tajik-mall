import { vendorMockReviews } from "@/lib/vendor-mock";

export default function VendorReviewsPage() {
  const averageRating =
    vendorMockReviews.reduce((sum, review) => sum + review.rating, 0) / vendorMockReviews.length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ddd4c8] bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#7e766b]">Reputation</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#2e2922]">Ratings & Reviews</h1>
        <p className="mt-2 text-sm text-[#6b6459]">
          Customer sentiment board with response placeholders for MVP.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <StatCard label="Average Rating" value={`${averageRating.toFixed(1)} / 5`} />
        <StatCard
          label="Pending Responses"
          value={String(vendorMockReviews.filter((review) => review.responseStatus === "pending").length)}
        />
        <StatCard label="Total Reviews" value={String(vendorMockReviews.length)} />
      </section>

      <section className="space-y-3">
        {vendorMockReviews.map((review) => (
          <article key={review.id} className="rounded-2xl border border-[#ddd4c8] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-[#2f2a23]">{review.productTitle}</p>
                <p className="text-xs text-[#7a7266]">
                  {review.customerName} | {review.createdAt}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
                  {review.rating} stars
                </span>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    review.responseStatus === "responded"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {review.responseStatus}
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm text-[#5f584d]">&quot;{review.comment}&quot;</p>

            <div className="mt-3 rounded-lg border border-[#e5ddcf] bg-[#faf6ef] p-3 text-sm text-[#6b6459]">
              Seller response (mock input): Thank you for your feedback. We are improving fulfillment
              quality continuously.
            </div>
          </article>
        ))}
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
