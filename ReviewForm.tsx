"use client";

import { useState } from "react";
import { StarInput } from "./StarRating";

export default function ReviewForm() {
  const [name, setName] = useState("");
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, stars, review }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.formErrors?.[0] || "Couldn't submit review");
      setStatus("done");
      setName("");
      setReview("");
      setStars(5);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-brand-border bg-brand-blue-tint p-5 text-sm text-brand-blue-deep">
        Thanks for your review! It will appear once approved by Charan Mobiles.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-brand-border p-5 shadow-card">
      <h3 className="font-display font-bold text-brand-blue-deep">Write a review</h3>

      <div className="mt-4 space-y-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
          minLength={2}
          className="w-full rounded-xl border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
        />
        <div>
          <p className="mb-1 text-xs font-medium text-brand-muted">Rating</p>
          <StarInput value={stars} onChange={setStars} />
        </div>
        <textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="Tell others about your experience..."
          required
          minLength={5}
          rows={4}
          className="w-full rounded-xl border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
        />
        {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}
        <p className="text-xs text-brand-muted">
          Star ratings indicate a suggested reward level. Actual offer/discount value is decided by
          Charan Mobiles.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full rounded-full bg-brand-blue py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === "submitting" ? "Submitting…" : "Submit Review"}
        </button>
      </div>
    </form>
  );
}
