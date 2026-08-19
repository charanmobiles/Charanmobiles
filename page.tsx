import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { StarDisplay } from "@/components/StarRating";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();

  const [{ data: featured }, { data: offers }, { data: events }, { data: reviews }] =
    await Promise.all([
      supabase
        .from("products")
        .select("*, product_images(*)")
        .eq("published", true)
        .eq("featured", true)
        .limit(8),
      supabase.from("offers").select("*").eq("active", true).limit(4),
      supabase.from("events").select("*").eq("active", true).limit(3),
      supabase.from("reviews").select("*").eq("approved", true).limit(6),
    ]);

  return (
    <>
      <Hero />

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold text-brand-blue-deep">
            SMARTPHONES FOR EVERY CHOICE
          </h2>
          <Link href="/products" className="text-sm font-semibold text-brand-blue hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {(featured ?? []).map((p) => (
            <ProductCard key={p.id} product={p as any} />
          ))}
          {(!featured || featured.length === 0) && (
            <p className="col-span-full text-sm text-brand-muted">
              Featured products will appear here once the owner publishes them.
            </p>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-brand-blue-tint py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-2xl font-bold text-brand-blue-deep">Categories</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Link
              href="/products?category=MOBILE_PHONES"
              className="group rounded-2xl border border-brand-border bg-white p-6 shadow-card transition-transform hover:-translate-y-1"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue text-3xl text-white transition-transform group-hover:rotate-6">
                📱
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-ink">Mobile Phones</h3>
              <p className="text-sm text-brand-muted">Latest and pre-owned smartphones.</p>
            </Link>
            <Link
              href="/products?category=ACCESSORIES"
              className="group rounded-2xl border border-brand-border bg-white p-6 shadow-card transition-transform hover:-translate-y-1"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-lime text-3xl text-brand-blue-deep transition-transform group-hover:rotate-6">
                🎧
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-ink">Accessories</h3>
              <p className="text-sm text-brand-muted">Earbuds, chargers, cables, smartwatches.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Offers */}
      {offers && offers.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-2xl font-bold text-brand-blue-deep">Current Offers</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {offers.map((offer) => (
              <div key={offer.id} className="rounded-2xl border border-brand-border p-5 shadow-card">
                <h3 className="font-display font-bold text-brand-blue">{offer.title}</h3>
                <p className="mt-1 text-sm text-brand-muted">{offer.description}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-brand-muted">
            Offers are subject to Charan Mobiles owner approval and availability.
          </p>
        </section>
      )}

      {/* Events */}
      {events && events.length > 0 && (
        <section className="bg-brand-blue-tint py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-2xl font-bold text-brand-blue-deep">Special Events</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {events.map((event) => (
                <div key={event.id} className="rounded-2xl border border-brand-border bg-white p-4 shadow-card">
                  <h3 className="font-semibold text-brand-ink">{event.title}</h3>
                  <p className="mt-1 text-sm text-brand-muted">{event.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-2xl font-bold text-brand-blue-deep">Customer Reviews</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {(reviews ?? []).map((r) => (
            <div key={r.id} className="rounded-2xl border border-brand-border p-4 shadow-card">
              <StarDisplay stars={r.stars} />
              <p className="mt-2 text-sm text-brand-ink">{r.review}</p>
              <p className="mt-2 text-xs font-medium text-brand-muted">— {r.name}</p>
            </div>
          ))}
          {(!reviews || reviews.length === 0) && (
            <p className="col-span-full text-sm text-brand-muted">No reviews yet — be the first!</p>
          )}
        </div>
        <Link
          href="/reviews"
          className="mt-6 inline-block rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
        >
          Write a review
        </Link>
      </section>

      {/* Why choose us */}
      <section className="bg-brand-blue-tint py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-2xl font-bold text-brand-blue-deep">
            Why Choose Charan Mobiles
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ["Trusted Local Shop", "Serving Naravi and Belthangady with genuine devices."],
              ["Fair Pricing", "Transparent prices with no hidden charges."],
              ["Real Support", "Reach us directly on call or WhatsApp — no bots."],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-2xl bg-white p-5 shadow-card">
                <h3 className="font-semibold text-brand-ink">{title}</h3>
                <p className="mt-1 text-sm text-brand-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
