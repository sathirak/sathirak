import { redHatMono, redHatText } from "@/modules/layout/fonts";
import "./globals.css";
import { Header } from "@/modules/layout/components/Header";
import { Footer } from "@/modules/layout/components/Footer";
import { GoogleTagManager } from "@next/third-parties/google";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Sathira's Grotto",
	description: "A blog about software, systems, and ideas",
	alternates: {
		types: {
			"application/rss+xml": "https://sathirak.com/feed.xml",
		},
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<head>
				<link
					rel="icon"
					type="image/png"
					href="/favicon/favicon-96x96.png"
					sizes="96x96"
				/>
				<link rel="shortcut icon" href="/favicon/favicon.ico" />
				<link
					rel="apple-touch-icon"
					sizes="180x180"
					href="/favicon/apple-touch-icon.png"
				/>
				<link rel="manifest" href="/favicon/site.webmanifest" />
				<link
					rel="stylesheet"
					href="https://cdn.jsdelivr.net/npm/katex@0.16.33/dist/katex.min.css"
				/>
				<link
					rel="alternate"
					type="application/rss+xml"
					title="Sathira's Grotto"
					href="/feed.xml"
				/>
			</head>
			<GoogleTagManager gtmId="G-EVEP2QMLHF" />
			<body
				className={`${redHatText.className} flex min-h-screen w-full flex-col`}
			>
				<Header />
				<div className="flex-grow">{children}</div>
				<Footer />
			</body>
		</html>
	);
}
