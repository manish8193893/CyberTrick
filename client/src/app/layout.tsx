import type { Metadata } from "next";
import "./globals.css";
import { ShopProvider } from "@/app/context/ShopContext";
import SiteFrame from "@/app/components/SiteFrame";

export const metadata: Metadata = {
  title: "Forma Goods — Everyday objects, considered",
  description: "A considered collection of useful things, made for everyday living.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><ShopProvider><SiteFrame>{children}</SiteFrame></ShopProvider></body>
    </html>
  );
}
