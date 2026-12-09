import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Suspense } from "react";
import { BottomNav, BottomNavView } from "@/components/BottomNav";
import { PwaRegister } from "@/components/PwaRegister";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import SplashScreen from "@/components/SplashScreen";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "NScan — QR & Barcode Scanner",
  description: "Create, customize and manage QR codes and barcodes.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "NScan" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5b5ce2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn("font-sans", geist.variable, "dark")}
      style={{ colorScheme: "dark" }}
    >
      <body>
        <SplashScreen />
        <Navbar />
        {children}
        <div className="bottom-nav-spacer" />
        <Suspense fallback={<BottomNavView active={null} />}>
          <BottomNav />
        </Suspense>
        <PwaRegister />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
