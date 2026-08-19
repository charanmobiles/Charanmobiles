"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { buildBuyNowWhatsAppLink } from "@/lib/whatsapp";

export default function BuyNowModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shareLocation, setShareLocation] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapsLink, setMapsLink] = useState<string | null>(null);

  const phoneValid = /^[6-9]\d{9}$/.test(phone.trim());
  const canSubmit = name.trim().length >= 2 && phoneValid;

  async function requestLocation() {
    setLocationError(null);
    if (!("geolocation" in navigator)) {
      setLocationError("Location isn't available in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapsLink(`https://maps.google.com/?q=${latitude},${longitude}`);
        setLocating(false);
      },
      () => {
        // Permission denied or unavailable — continue without location.
        setLocationError("Location permission was not granted. Continuing without it.");
        setShareLocation(false);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function handleShareToggle(checked: boolean) {
    setShareLocation(checked);
    if (checked) requestLocation();
    else setMapsLink(null);
  }

  function handleSubmit() {
    if (!canSubmit) return;
    const link = buildBuyNowWhatsAppLink({
      product,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      mapsLink: shareLocation ? mapsLink : null,
    });
    window.open(link, "_blank", "noopener,noreferrer");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-brand-ink/40 backdrop-blur-sm md:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-fadeUp rounded-t-3xl bg-white p-6 shadow-card md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-brand-blue-deep">Buy Now</h3>
          <button onClick={onClose} aria-label="Close" className="text-brand-muted hover:text-brand-ink">
            ✕
          </button>
        </div>
        <p className="mt-1 text-sm text-brand-muted">{product.name}</p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-brand-muted">Customer Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1 w-full rounded-xl border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-brand-muted">Customer Mobile Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
              inputMode="numeric"
              className="mt-1 w-full rounded-xl border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
            />
            {phone.length > 0 && !phoneValid && (
              <p className="mt-1 text-xs text-red-500">Enter a valid 10-digit mobile number.</p>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-brand-ink">
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(e) => handleShareToggle(e.target.checked)}
              className="h-4 w-4 accent-brand-blue"
            />
            Share my location
          </label>
          {locating && <p className="text-xs text-brand-muted">Requesting location permission…</p>}
          {locationError && <p className="text-xs text-brand-muted">{locationError}</p>}
          {mapsLink && shareLocation && (
            <p className="text-xs text-brand-blue">Location attached ✓</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="mt-2 w-full rounded-full bg-brand-lime py-3 text-sm font-semibold text-brand-blue-deep transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            CONTINUE ON WHATSAPP
          </button>
          <p className="text-center text-[11px] text-brand-muted">
            This opens WhatsApp with your enquiry pre-filled — you choose when to send it.
          </p>
        </div>
      </div>
    </div>
  );
}
