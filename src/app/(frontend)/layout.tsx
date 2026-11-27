import type { Metadata } from "next";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { getHospitalSchema } from "@/lib/schema";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Gani Hospital | Maternity & Child Health Care | Kadayanallur",
    template: "%s | Gani Hospital",
  },
  description:
    "Gani Hospital — Where Every Birth is a Blessing. Trusted maternity and child healthcare in Kadayanallur with 500+ successful deliveries. 24/7 Emergency Care.",
  keywords: [
    "Gani Hospital",
    "maternity hospital Kadayanallur",
    "best gynecologist Kadayanallur",
    "child hospital Tenkasi",
    "pregnancy hospital",
    "NICU Kadayanallur",
    "Dr Baseera Banu",
    "24/7 emergency hospital",
  ],
  authors: [{ name: "Gani Hospital" }],
  openGraph: {
    title: "Gani Hospital | Maternity & Child Health Care",
    description:
      "Where Every Birth is a Blessing. Trusted maternity and child healthcare in Kadayanallur.",
    url: "https://www.ganihospital.in",
    siteName: "Gani Hospital",
    locale: "en_IN",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSiteSettings();

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500&family=Playfair+Display:wght@700;800&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-warm-white text-foreground font-body">
        {/* Schema.org Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(getHospitalSchema()) }}
        />
        <Header settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <WhatsAppButton whatsapp={settings.whatsapp} />
      </body>
    </html>
  );
}
