import Link from "next/link";

import { formatSomoni } from "@/lib/currency";
import { getCustomerCatalog } from "@/lib/customer-catalog";
import { Product } from "@/lib/types";

const FEATURED_CATEGORIES = [
  {
    key: "kitchen",
    title: "Kitchen Appliances",
    subtitle: "Cookware and daily kitchen tools",
    imageUrl: "/products/Kitchen Appliances.jpg",
  },
  {
    key: "home",
    title: "Home Essentials",
    subtitle: "Products that keep your home ready",
    imageUrl: "/products/home-Essentials.jpg",
  },
  {
    key: "groceries",
    title: "Groceries",
    subtitle: "Fresh and pantry staples",
    imageUrl: "/products/123456.jpg",
  },
  {
    key: "cleaning",
    title: "Cleaning Supplies",
    subtitle: "Detergents and sprays",
    imageUrl: "/products/cleaning.jpg",
  },
] as const;

const BRAND_NAMES = ["PHILIPS", "Cuisinart", "NESPRESSO", "nutribullet"] as const;

type CustomerHomeProps = {
  customerId: string;
};

export async function CustomerHome(props: CustomerHomeProps) {
  const data = await getCustomerCatalog(props.customerId);
  const products = data.products;

  const bestSellers = [...products]
    .sort((left, right) => right.stock - left.stock || right.price - left.price)
    .slice(0, 4);

  const bestSellerIds = new Set(bestSellers.map((product) => product.id));
  const dealPool = products.filter((product) => !bestSellerIds.has(product.id));

  const todayDeals = [...(dealPool.length >= 4 ? dealPool : products)]
    .sort((left, right) => left.price - right.price)
    .slice(0, 4);

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-[26px] border border-[#d8d0c3] bg-[#f4efe7] shadow-[0_16px_40px_rgba(38,32,24,0.08)]">
        <div className="grid gap-3 p-3 lg:grid-cols-[240px_1fr_240px]">
          <article className="relative overflow-hidden rounded-2xl border border-[#dfd7ca] bg-[#eee7dc]">
            <img
              src="/products/side%20groceries.jpg"
              alt="Groceries side banner"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1f1a13]/25 via-transparent to-[#1f1a13]/60 p-4 text-white">
              <p className="text-xs font-semibold tracking-[0.18em]">LIMITED OFFER</p>
              <p className="mt-2 text-4xl font-bold">40% OFF</p>
              <p className="mt-2 text-sm text-white/90">Selected home and grocery items</p>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-[#dfd7ca] bg-[#efe8de]">
            <img src="/products/groceries.jpg" alt="Main groceries banner" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(245,240,232,0.7)_0%,rgba(245,240,232,0.9)_45%,rgba(245,240,232,0.75)_100%)] p-8 text-center">
              <p className="text-sm uppercase tracking-[0.22em] text-[#5f7b4e]">
                <span className="text-[#7d756a]">T</span>
                <span>ajik </span>
                <span className="text-[#7d756a]">M</span>
                <span>all marketplace</span>
              </p>
              <h1 className="mx-auto mt-5 max-w-[620px] text-5xl font-semibold leading-tight text-[#2b261f]">
                Everything You Need for Your Home
              </h1>
              <p className="mx-auto mt-4 max-w-[540px] text-lg text-[#5b5449]">
                Discover home appliances, kitchenware, groceries, and cleaning products in one place.
              </p>
              <Link
                href="/customer/products"
                className="mt-8 inline-flex rounded-xl bg-[#5f7b4e] px-7 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#4f6940]"
              >
                Shop Products
              </Link>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-[#dfd7ca] bg-[#eee8de]">
            <img
              src="/products/side%20groceries.jpg"
              alt="Fresh groceries side banner"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(244,239,230,0.45)_0%,rgba(244,239,230,0.94)_62%,rgba(244,239,230,0.96)_100%)] p-5">
              <p className="text-sm uppercase tracking-[0.18em] text-[#6a6153]">Fresh stock</p>
              <h2 className="mt-2 text-4xl font-semibold leading-tight text-[#2b261f]">Groceries</h2>
              <p className="mt-2 text-sm text-[#5f5648]">Daily essentials delivered with your full order.</p>
              <Link
                href="/customer/products"
                className="mt-4 inline-flex rounded-lg bg-[#5f7b4e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4f6940]"
              >
                Browse
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Featured Categories" actionLabel="View All" actionHref="/customer/products" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FEATURED_CATEGORIES.map((category) => (
            <article key={category.key} className="overflow-hidden rounded-2xl border border-[#ddd5c8] bg-white shadow-sm">
              <div className="h-36 border-b border-[#ede4d7] bg-[#f4eee3]">
                <img src={category.imageUrl} alt={category.title} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-2 p-4">
                <h3 className="text-2xl font-semibold text-[#2f2a23]">{category.title}</h3>
                <p className="text-sm text-[#6e665a]">{category.subtitle}</p>
                <Link
                  href="/customer/products"
                  className="inline-flex rounded-lg bg-[#5f7b4e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4f6940]"
                >
                  Shop Now
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Best Sellers" actionLabel="View All" actionHref="/customer/products" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {bestSellers.map((product, index) => (
            <ProductCard key={product.id} product={product} badge={getBadgeLabel(index)} />
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-[24px] border border-[#ddd5c8] bg-[#f3ede3] p-5">
        <h2 className="text-5xl font-semibold text-[#2f2a23]">Today&apos;s Deals</h2>
        <div className="grid gap-4 lg:grid-cols-4">
          {todayDeals.map((product, index) => (
            <article key={product.id} className="relative overflow-hidden rounded-2xl border border-[#dbd3c6] bg-white">
              <img src={product.imageUrl} alt={product.title} className="h-40 w-full object-cover" />
              <div className="absolute left-3 top-3 rounded-md bg-[#5f7b4e] px-3 py-1 text-xs font-semibold text-white">
                {index === 0 ? "Save 30%" : index === 1 ? "Up to 50%" : index === 2 ? "Great Deals" : "20% Off"}
              </div>
              <div className="p-4">
                <p className="text-xl font-semibold text-[#322c24]">{product.title}</p>
                <p className="mt-2 text-sm text-[#6d6559]">Deal price: {formatSomoni(Math.max(1, Math.round(product.price * 0.8)))}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[22px] border border-[#ddd5c8] bg-white px-6 py-5">
        <div className="grid gap-4 md:grid-cols-3">
          <ServiceHighlight title="Free Shipping" subtitle="On all orders above TJS 150" />
          <ServiceHighlight title="Easy Returns" subtitle="7-day hassle-free return support" />
          <ServiceHighlight title="24/7 Customer Support" subtitle="Live support for every order" />
        </div>
      </section>

      <section className="rounded-[22px] border border-[#ddd5c8] bg-[#f1ebdf] px-7 py-5">
        <div className="grid gap-4 text-center sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_NAMES.map((brand) => (
            <p key={brand} className="text-5xl font-bold tracking-wide text-[#5d5548]">
              {brand}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}

function ProductCard(props: { product: Product; badge: string }) {
  const rating = 4 + (props.product.stock % 9) / 10;

  return (
    <article className="overflow-hidden rounded-2xl border border-[#ddd5c8] bg-white shadow-sm">
      <div className="relative h-52 w-full border-b border-[#ede4d7] bg-[#f4eee3]">
        <img src={props.product.imageUrl} alt={props.product.title} className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-md bg-[#5f7b4e] px-3 py-1 text-xs font-semibold text-white">
          {props.badge}
        </span>
      </div>
      <div className="space-y-2 p-4">
        <h3 className="text-2xl font-semibold text-[#2f2a23]">{props.product.title}</h3>
        <p className="text-sm text-[#6d6559]">{formatSomoni(props.product.price)}</p>
        <p className="text-sm text-[#81796d]">Customer rating: {rating.toFixed(1)}/5</p>
        <Link
          href="/customer/products"
          className="inline-flex rounded-md border border-[#d6cdbe] px-4 py-2 text-sm font-semibold text-[#4f493f] transition hover:border-[#bfb39f] hover:bg-[#f7f2ea]"
        >
          View in Catalog
        </Link>
      </div>
    </article>
  );
}

function SectionHeading(props: { title: string; actionLabel: string; actionHref: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#dfd7c9] pb-2">
      <h2 className="text-5xl font-semibold text-[#2f2a23]">{props.title}</h2>
      <Link href={props.actionHref} className="text-lg font-semibold text-[#665e51] hover:text-[#4a4339]">
        {props.actionLabel}
      </Link>
    </div>
  );
}

function ServiceHighlight(props: { title: string; subtitle: string }) {
  return (
    <article className="rounded-xl border border-[#e1d9cb] bg-[#faf6ef] px-4 py-3">
      <p className="text-xl font-semibold text-[#302a22]">{props.title}</p>
      <p className="mt-1 text-sm text-[#6d665a]">{props.subtitle}</p>
    </article>
  );
}

function getBadgeLabel(index: number) {
  if (index === 0) {
    return "20% OFF";
  }

  if (index === 1) {
    return "Bestseller";
  }

  if (index === 2) {
    return "Sale";
  }

  return "Popular";
}
