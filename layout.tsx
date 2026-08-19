import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://charanmobiles.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CHARAN MOBILES | Mobile Phones & Accessories | Naravi",
    template: "%s | CHARAN MOBILES",
  },
  description:
    "Charan Mobiles, Naravi - mobile phones, accessories, offers and customer support.",
  keywords: [
    "Charan Mobiles",
    "mobile shop Naravi",
    "mobile phones Naravi",
    "mobile accessories Naravi",
    "Belthangady mobile shop",
    "Dakshina Kannada mobile shop",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    title: "CHARAN MOBILES | Smart Choice. Smart Life.",
    description:
      "Your trusted destination for modern mobile phones and accessories in Naravi.",
    url: siteUrl,
    siteName: "CHARAN MOBILES",
    locale: "en_IN",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1769E0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Charan Mobiles",
    image: `${siteUrl}/icons/icon-512.png`,
    telephone: "+916360509055",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Near Sooryanarayana Temple, Naravi",
      addressLocality: "Belthangady Taluk",
      addressRegion: "Karnataka",
      postalCode: "574109",
      addressCountry: "IN",
    },
    url: siteUrl,
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Header />
        <main className="min-h-screen bg-white">{children}</main>
        <Footer />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
