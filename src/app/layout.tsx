import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { CartProvider } from "@/context/CartContext";
import { PwaProvider } from "@/components/PwaManager";
import { VisitorTracker } from "@/components/VisitorTracker";
import { NotificationAutoPrompt } from "@/components/NotificationAutoPrompt";
import { AppShell } from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MADIG FOODS — Where Quality meets Flavour",
  description:
    "Premium wholesale packs and retail food distribution by MADIG FOODS. Live shipment inventory, direct customer payment links, and fast card checkout.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MADIG FOODS",
  },
  icons: {
    icon: "/images/madig-logo.jpg",
    apple: "/images/madig-logo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#006B38",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#006B38]/15 selection:text-[#006B38]">
        <PwaProvider>
          <CurrencyProvider>
            <AuthProvider>
              <CustomerAuthProvider>
                <CartProvider>
                  <VisitorTracker />
                  <NotificationAutoPrompt />
                  <AppShell>{children}</AppShell>
                </CartProvider>
              </CustomerAuthProvider>
            </AuthProvider>
          </CurrencyProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
