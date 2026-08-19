"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/lib/types";
import BuyNowModal from "@/components/BuyNowModal";
import { buildCallLink, buildGeneralEnquiryWhatsAppLink } from "@/lib/whatsapp";

const CONDITION_LABEL: Record<string, string> = {
  NEW: "New",
  USED: "Used",
  REFURBISHED: "Refurbished",
  OPEN_BOX: "Open Box",
};

export default function ProductDetailClient({ product }: { product: Product }) {
  const [activeImage, setActiveImage] = useState(0);
  const [showBuyNow, setShowBuyNow] = useState(false);
  const images = product.images && product.images.length > 0
    ? product.images
    : [{ id: "placeholder", url: "/icons/placeholder-phone.png", product_id: product.id, sort_order: 0 }];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="protected-image relative aspect-square overflow-hidden rounded-2xl border border-brand-border bg-brand-blue-tint">
            <Image
              src={images[activeImage].url}
              alt={product.name}
              fill
              className="object-contain p-6"
              onContextMenu={(e) => e.preventDefault()}
              draggable={false}
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border ${
                    i === activeImage ? "border-brand-blue" : "border-brand-border"
                  }`}
                >
                  <Image src={img.url} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-brand-muted">{product.brand}</p>
          <h1 className="font-display text-2xl font-bold text-brand-ink">{product.name}</h1>
          <p className="mt-1 text-sm text-brand-blue">{CONDITION_LABEL[product.condition]}</p>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-3xl font-bold text-brand-blue">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.previous_price && (
              <span className="text-sm text-brand-muted line-through">
                ₹{product.previous_price.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm font-medium">
            {product.stock_status === "IN_STOCK" && (
              <span className="text-brand-blue">In stock</span>
            )}
            {product.stock_status === "LIMITED" && (
              <span className="text-amber-600">Limited stock</span>
            )}
            {product.stock_status === "OUT_OF_STOCK" && (
              <span className="text-red-500">Out of stock</span>
            )}
          </p>

          {product.description && (
            <p className="mt-4 text-sm leading-relaxed text-brand-ink">{product.description}</p>
          )}

          <div id="buy-now" className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setShowBuyNow(true)}
              disabled={product.stock_status === "OUT_OF_STOCK"}
              className="rounded-full bg-brand-lime px-6 py-3 text-sm font-semibold text-brand-blue-deep transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              BUY NOW
            </button>
            <a
              href={buildGeneralEnquiryWhatsAppLink(
                `Hi, I'm interested in ${product.name} (₹${product.price}).`
              )}
              className="rounded-full border border-brand-blue px-6 py-3 text-sm font-semibold text-brand-blue"
            >
              WHATSAPP
            </a>
            <a href={buildCallLink()} className="rounded-full border border-brand-border px-6 py-3 text-sm font-semibold text-brand-ink">
              CALL
            </a>
          </div>

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-8">
              <h2 className="font-display font-bold text-brand-blue-deep">Specifications</h2>
              <div className="mt-3 divide-y divide-brand-border rounded-2xl border border-brand-border">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="text-brand-muted">{key}</span>
                    <span className="font-medium text-brand-ink">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showBuyNow && <BuyNowModal product={product} onClose={() => setShowBuyNow(false)} />}
    </div>
  );
}
