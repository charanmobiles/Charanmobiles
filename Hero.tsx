import Link from "next/link";
import { buildCallLink, buildGeneralEnquiryWhatsAppLink } from "@/lib/whatsapp";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-blue-tint">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
        <div className="animate-fadeUp">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-brand-blue-deep md:text-5xl">
            CHARAN MOBILES
          </h1>
          <p className="mt-2 text-lg font-semibold text-brand-blue">SMART CHOICE. SMART LIFE.</p>
          <p className="mt-4 max-w-md text-brand-muted">
            Your trusted destination for modern mobile phones and accessories.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-card transition-transform hover:-translate-y-0.5"
            >
              EXPLORE PRODUCTS
            </Link>
            <a
              href={buildGeneralEnquiryWhatsAppLink("Hi Charan Mobiles, I'd like to know more.")}
              className="rounded-full bg-brand-lime px-6 py-3 text-sm font-semibold text-brand-blue-deep shadow-card transition-transform hover:-translate-y-0.5"
            >
              WHATSAPP US
            </a>
            <a
              href={buildCallLink()}
              className="rounded-full border border-brand-blue px-6 py-3 text-sm font-semibold text-brand-blue transition-transform hover:-translate-y-0.5"
            >
              CALL NOW
            </a>
          </div>
        </div>

        {/* Lightweight animated smartphone showcase — pure CSS, GPU-friendly */}
        <div className="relative h-72 md:h-96" aria-hidden="true">
          <div className="lime-glow absolute inset-x-8 top-1/2 h-56 w-56 -translate-y-1/2 animate-glowPulse rounded-full" />
          <div className="blue-glow absolute inset-0 rounded-full" />

          <div className="absolute left-1/4 top-6 h-40 w-20 animate-floatY rounded-3xl border border-brand-border bg-white shadow-card md:h-52 md:w-28">
            <div className="m-1.5 h-[calc(100%-12px)] rounded-2xl bg-gradient-to-b from-brand-blue to-brand-blue-deep" />
          </div>

          <div className="absolute left-1/2 top-1/3 h-44 w-24 -translate-x-1/2 animate-slowSpin rounded-3xl border border-brand-border bg-white shadow-card md:h-60 md:w-32">
            <div className="m-1.5 h-[calc(100%-12px)] rounded-2xl bg-gradient-to-b from-brand-blue-deep to-brand-ink" />
          </div>

          <div className="absolute right-4 top-12 h-36 w-[4.5rem] animate-floatYReverse rounded-3xl border border-brand-border bg-white shadow-card md:h-48 md:w-24">
            <div className="m-1.5 h-[calc(100%-12px)] rounded-2xl bg-gradient-to-b from-brand-lime to-brand-blue" />
          </div>
        </div>
      </div>
    </section>
  );
}
