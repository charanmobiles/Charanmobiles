import Link from "next/link";
import { buildCallLink, buildGeneralEnquiryWhatsAppLink } from "@/lib/whatsapp";

export default function Footer() {
  const year = new Date().getFullYear();
  const mapsQuery = encodeURIComponent("Charan Mobiles, Naravi, Karnataka 574109");

  return (
    <footer className="border-t border-brand-border bg-brand-blue-tint">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-lg font-bold text-brand-blue-deep">CHARAN MOBILES</h3>
          <p className="mt-1 text-sm font-medium text-brand-blue">SMART CHOICE. SMART LIFE.</p>
          <p className="mt-3 text-sm text-brand-muted">Muthu Kumar.M</p>
        </div>

        <div className="text-sm text-brand-muted">
          <p>Near Sooryanarayana Temple,</p>
          <p>Naravi, Belthangady Taluk,</p>
          <p>Dakshina Kannada District,</p>
          <p>Karnataka 574109</p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <a href={buildCallLink()} className="text-brand-blue hover:underline">
            Call: +91 63605 09055
          </a>
          <a
            href={buildGeneralEnquiryWhatsAppLink("Hi Charan Mobiles, I have a question.")}
            className="text-brand-blue hover:underline"
          >
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com/charanmobiles09?igsh=anR2ajczeWRrcHoy"
            className="text-brand-blue hover:underline"
          >
            Instagram
          </a>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
            className="w-fit rounded-full bg-brand-lime px-4 py-1.5 font-semibold text-brand-blue-deep"
          >
            GET DIRECTIONS
          </a>
        </div>
      </div>
      <div className="border-t border-brand-border py-4 text-center text-xs text-brand-muted">
        © {year} Charan Mobiles. All rights reserved.
      </div>
    </footer>
  );
}
