import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "M&Co Gaming Café OS", template: "%s · M&Co Café OS" },
  description: "Run your gaming café: stations, sessions, billing, bookings, customers and tournaments.",
  robots: { index: false, follow: false }, // app screens are private; marketing pages opt in individually
};

export const viewport: Viewport = {
  themeColor: "#121216",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
