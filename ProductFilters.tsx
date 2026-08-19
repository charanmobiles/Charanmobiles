"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";

const CONDITIONS = ["NEW", "USED", "REFURBISHED", "OPEN_BOX"];

export default function ProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("search", search || null);
  }

  const FilterControls = (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold uppercase text-brand-muted">Category</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {["MOBILE_PHONES", "ACCESSORIES"].map((c) => (
            <button
              key={c}
              onClick={() => updateParam("category", searchParams.get("category") === c ? null : c)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                searchParams.get("category") === c
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-brand-border text-brand-ink"
              }`}
            >
              {c === "MOBILE_PHONES" ? "Mobile Phones" : "Accessories"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase text-brand-muted">Condition</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button
              key={c}
              onClick={() => updateParam("condition", searchParams.get("condition") === c ? null : c)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                searchParams.get("condition") === c
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-brand-border text-brand-ink"
              }`}
            >
              {c.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase text-brand-muted">Sort</p>
        <select
          value={searchParams.get("sort") ?? "newest"}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="mt-2 w-full rounded-xl border border-brand-border px-3 py-2 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="az">A → Z</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="mb-6">
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search mobile phones & accessories..."
          className="flex-1 rounded-full border border-brand-border px-4 py-2.5 text-sm outline-none focus:border-brand-blue"
        />
        <button
          type="submit"
          className="rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="rounded-full border border-brand-border px-4 py-2.5 text-sm font-medium md:hidden"
        >
          Filters
        </button>
      </form>

      <div className="mt-4 hidden md:block">{FilterControls}</div>

      {sheetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end bg-brand-ink/40 md:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display font-bold text-brand-blue-deep">Filters</h3>
              <button onClick={() => setSheetOpen(false)}>✕</button>
            </div>
            {FilterControls}
            <button
              onClick={() => setSheetOpen(false)}
              className="mt-5 w-full rounded-full bg-brand-lime py-3 text-sm font-semibold text-brand-blue-deep"
            >
              Show results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
