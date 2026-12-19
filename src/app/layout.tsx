import type { Metadata } from "next";
import { Syne, Manrope } from "next/font/google";
import "./globals.css";
import { brand } from "@/config/brand";
import { StoreProvider } from "@/lib/store";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import PushListener from "@/components/PushListener";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import { CatalogProvider } from "@/components/CatalogProvider";
import { fetchProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";

const display = Syne({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700", "800"] });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(brand.site),
  title: { default: `${brand.name} Clothes | ${brand.tagline} — Official Store`, template: `%s | ${brand.name}` },
  description: "Shop Zevora Clothes official online store for Men, Women & Kids. Winter hoodies, summer dresses, monsoon jackets, oversized tees & exclusive Zevora discount coupons across India.",
  keywords: [
    "Zevora", "Zevora Clothes", "zevoraclothes", "zevoraclothes.shop",
    "trending clothes", "trending clothes India", "trending winter",
    "winter jacket", "winter jacket for men", "puffer jacket", "fleece hoodie",
    "oversized t-shirt India", "summer dresses women", "monsoon rain jacket",
    "kids winter wear", "online clothing store India",
    "Zevora discount coupon", "Zevora clothes coupon", "Zevora official store",
  ],
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: ["/icon-192.png"],
  },
  openGraph: {
    type: "website",
    siteName: "Zevora Clothes",
    title: "Zevora Clothes | Style Without Season — Official Store",
    description: "Official Zevora Clothing Store in India. Shop Men, Women & Kids apparel for Winter, Summer & Monsoon with fast delivery and UPI/Card checkout.",
    url: brand.site,
    images: [
      { url: "/demo/banner-winter-d.jpg", width: 1200, height: 630, alt: "Zevora Clothes Collection" },
      { url: "/logo.jpg", width: 512, height: 512, alt: "Zevora Logo" },
    ],
  },
  verification: {
    google: "gX6ZQFvaIXNRLDOhbQtfug-Smwz-jYS45Q97Dw3ws0U",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zevora Clothes | Style Without Season",
    description: "Shop Men, Women & Kids fashion at Zevora Clothes official store.",
    images: ["/demo/banner-winter-d.jpg"],
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ClothingStore",
      "@id": `${brand.site}/#store`,
      name: "Zevora Clothes",
      alternateName: "Zevora",
      url: brand.site,
      logo: `${brand.site}/logo.jpg`,
      image: `${brand.site}/demo/banner-winter-d.jpg`,
      description: "Zevora Clothes — Trending clothing for men, women and kids across India for Winter, Summer and Monsoon.",
      priceRange: "₹799 - ₹4999",
    },
    {
      "@type": "WebSite",
      "@id": `${brand.site}/#website`,
      url: brand.site,
      name: "Zevora Clothes",
      potentialAction: {
        "@type": "SearchAction",
        target: `${brand.site}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await fetchProducts();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <StoreProvider>
          <CatalogProvider products={products}>
          <AppDownloadBanner />
          <Header />
          <main>{children}</main>
          <Footer />
          <BottomNav />
          <PushListener />
        </CatalogProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
