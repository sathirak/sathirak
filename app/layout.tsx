import type { Metadata } from "next";

import { redHatMono, redHatText } from "./fonts";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sathira",
    template: "%s · Sathira",
  },
  description: "Systems engineering, HPC, and infrastructure. Student at SLIIT.",
  icons: {
    icon: [
      {
        url: "/favicon/favicon-96x96.png",
        type: "image/png",
        sizes: "96x96",
      },
      {
        url: "/favicon/favicon.svg",
        type: "image/svg+xml",
      },
    ],
    shortcut: "/favicon/favicon.ico",
    apple: {
      url: "/favicon/apple-touch-icon.png",
      sizes: "180x180",
    },
  },
  manifest: "/favicon/site.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${redHatText.variable} ${redHatMono.variable}`}>
      <head>
        <meta name="apple-mobile-web-app-title" content="Sathira" />
      </head>
      <body className={redHatText.className}>
        <div className="shell">
          <a className="skip-link" href="#content">
            Skip to content
          </a>
          <Header />
          <main id="content" className="site-main">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
