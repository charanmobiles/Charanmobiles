import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";

const CONDITION_LABEL: Record<string, string> = {
  NEW: "New",
  USED: "Used",
  REFURBISHED: "Refurbished",
  OPEN_BOX: "Open Box",
};

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0]?.url ?? "/icons/placeholder-phone.png";
  const outOfStock = product.stock_status === "OUT_OF_STOCK";

  return (
    <div className="product-card group rounded-2xl border border-brand-border bg-white p-3 shadow-card">
      <Link href={`/products/${product.id}`} className="block">
        <div className="protected-image relative aspect-square overflow-hidden rounded-xl bg-brand-blue-tint">
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
          />
          {product.featured && (
            <span className="absolute left-2 top-2 rounded-full bg-brand-lime px-2 py-0.5 text-xs font-semibold text-brand-blue-deep">
              Featured
            </span>
          )}
          {outOfStock && (
            <span className="absolute right-2 top-2 rounded-full bg-brand-ink/80 px-2 py-0.5 text-xs font-semibold text-white">
              Out of stock
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-xs font-medium text-brand-muted">{product.brand}</p>
          <h3 className="line-clamp-1 font-semibold text-brand-ink">{product.name}</h3>
          <p className="text-xs text-brand-muted">{CONDITION_LABEL[product.condition]}</p>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-display text-lg font-bold text-brand-blue">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.previous_price && (
              <span className="text-xs text-brand-muted line-through">
                ₹{product.previous_price.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="mt-3 flex gap-2">
        <Link
          href={`/products/${product.id}`}
          className="flex-1 rounded-full border border-brand-blue py-2 text-center text-xs font-semibold text-brand-blue transition-colors hover:bg-brand-blue hover:text-white"
        >
          VIEW DETAILS
        </Link>
        <Link
          href={`/products/${product.id}#buy-now`}
          className="flex-1 rounded-full bg-brand-lime py-2 text-center text-xs font-semibold text-brand-blue-deep transition-transform hover:-translate-y-0.5"
        >
          BUY NOW
        </Link>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-3">
      <div className="skeleton aspect-square w-full" />
      <div className="skeleton mt-3 h-3 w-2/3" />
      <div className="skeleton mt-2 h-4 w-full" />
      <div className="skeleton mt-2 h-5 w-1/2" />
    </div>
  );
}
