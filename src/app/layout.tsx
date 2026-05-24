/**
 * Root layout — applies to every route.
 * Uses next/font for Geist (no layout shift) and sets up all client providers.
 * @author Yassim BEN HADDOU
 */

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Providers } from "@/components/layout/providers";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

// -----------------------------------------------------------------------
// Fonts
// -----------------------------------------------------------------------

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// -----------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------

export const metadata: Metadata = {
  title: {
    template: "%s | Cloud Cost Insights",
    default: "Cloud Cost Insights",
  },
  description:
    "Explore, compare, and visualize cloud infrastructure costs across AWS, Azure, and GCP.",
  keywords: [
    "cloud cost",
    "FinOps",
    "AWS",
    "Azure",
    "GCP",
    "cost optimization",
    "cloud pricing",
  ],
  authors: [{ name: "Yassim BEN HADDOU" }],
  robots: { index: false, follow: false }, // internal tool — keep out of search
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f1a" },
  ],
  width: "device-width",
  initialScale: 1,
};

// -----------------------------------------------------------------------
// Layout
// -----------------------------------------------------------------------

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans antialiased">
        <Providers>
          {/*
           * Shell: fixed sidebar + scrollable main content column.
           * On mobile the sidebar is hidden; the Header provides a burger toggle.
           */}
          <div className="flex min-h-dvh">
            {/* Sidebar — visible on lg+ screens */}
            <div className="hidden lg:flex lg:shrink-0">
              <Sidebar />
            </div>

            {/* Main column */}
            <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
              <Header />
              <main
                id="main-content"
                className="flex-1 overflow-y-auto scrollbar-thin"
              >
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
