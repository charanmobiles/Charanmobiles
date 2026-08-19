import type { Product } from "./types";

const SHOP_WHATSAPP = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || "916360509055";

interface BuyNowDetails {
  product: Product;
  customerName: string;
  customerPhone: string;
  mapsLink: string | null;
}

/**
 * Builds the pre-filled WhatsApp "Buy Now" message and returns a
 * wa.me link. This does NOT send anything automatically — the
 * customer still has to press send inside WhatsApp. A website
 * cannot silently deliver a WhatsApp message on someone's behalf.
 */
export function buildBuyNowWhatsAppLink({
  product,
  customerName,
  customerPhone,
  mapsLink,
}: BuyNowDetails): string {
  const lines = [
    "CHARAN MOBILES - BUY NOW ENQUIRY",
    "",
    `Product: ${product.name}`,
    `Price: ₹${product.price.toLocaleString("en-IN")}`,
    `Condition: ${product.condition.replace("_", " ")}`,
    "",
    `Customer Name: ${customerName}`,
    `Customer Phone: ${customerPhone}`,
    `Customer Location: ${mapsLink ?? "Not shared"}`,
  ];

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${SHOP_WHATSAPP}?text=${message}`;
}

export function buildGeneralEnquiryWhatsAppLink(text: string): string {
  return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function buildCallLink(): string {
  return `tel:+${SHOP_WHATSAPP}`;
}
