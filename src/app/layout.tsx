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
  title: { default: `${brand.name} | ${brand.tagline}`, template: `%s | ${brand.name}` },
  description: brand.description,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await fetchProducts();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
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
