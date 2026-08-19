"use client";

import { useState } from "react";

export function StarDisplay({ stars }: { stars: number }) {
  return (
    <div className="flex gap-0.5 text-brand-lime" aria-label={`${stars} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= stars ? "text-brand-blue" : "text-brand-border"}>
          ★
        </span>
      ))}
      <span className="ml-1 text-xs text-brand-muted">({stars * 1}% suggested reward)</span>
    </div>
  );
}

export function StarInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1 text-2xl">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          aria-label={`${n} star`}
          className={`transition-transform hover:scale-110 ${
            n <= (hover || value) ? "text-brand-blue" : "text-brand-border"
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
