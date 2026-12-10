import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { DemoProvider } from "@/context/DemoContext";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import DemoSwitcher from "@/components/DemoSwitcher";
import Footer from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://phanore.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PHANORÉ PARIS | Multi-Demo Luxury Commerce Platform",
    template: "%s | PHANORÉ PARIS",
  },
  description:
    "Luxury foundation, botanical setting mists, and couture lip elixirs — showcasing LUX1 Classic, POP Bold, and MINIMAL Kinetic storefront editions.",
  openGraph: {
    title: "PHANORÉ PARIS | Rise Into Timeless Beauty",
    description:
      "Discover Phanoré Paris — weightless mineral pigments and skincare-infused luxury cosmetics.",
    type: "website",
    siteName: "Phanoré Paris",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Phanoré Paris",
    url: siteUrl,
    description:
      "Luxury complexion, botanical prep, and couture beauty formulations.",
  };

  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FDFBF7] text-[#2D0A10]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <DemoProvider>
          <AuthProvider>
            <CartProvider>
              <Navbar />
              <CartDrawer />
              <DemoSwitcher />
              <main className="flex-1">{children}</main>
              <Footer />
            </CartProvider>
          </AuthProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
