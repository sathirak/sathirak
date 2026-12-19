/**
 * Tailwind CSS Configuration
 *
 * Design language follows Apple's system qualities (see apple.design.md):
 * - one interactive accent, full-pill CTAs, hairline dividers
 * - 17px body copy, tight negative tracking at display sizes
 * - weight ladder 300 / 400 / 600 / 700 (500 deliberately absent)
 * - exactly one shadow, reserved for product imagery
 *
 * The brand palette (teal → orange → yellow) is unchanged. Surfaces and text
 * are semantic tokens backed by CSS variables in app/globals.css, so the site
 * follows the OS light/dark preference automatically.
 */
import type { Config } from "tailwindcss";

export default {
	darkMode: "media",
	content: [
		"./modules/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
		"./mdx-components.tsx",
	],
	theme: {
		extend: {
			colors: {
				// Semantic surfaces/text (auto light/dark via CSS variables)
				canvas: "rgb(var(--canvas) / <alpha-value>)",
				parchment: "rgb(var(--parchment) / <alpha-value>)",
				surface: {
					DEFAULT: "rgb(var(--surface) / <alpha-value>)",
					secondary: "rgb(var(--surface-2) / <alpha-value>)",
				},
				ink: {
					DEFAULT: "rgb(var(--ink) / <alpha-value>)",
					muted: "rgb(var(--ink-muted) / <alpha-value>)",
					subtle: "rgb(var(--ink-subtle) / <alpha-value>)",
				},
				hairline: "rgb(var(--hairline) / <alpha-value>)",
				divider: "rgb(var(--divider) / <alpha-value>)",

				// Brand identity: teal → orange → yellow gradient system
				brand: {
					primary: {
						DEFAULT: "#14b8a6", // teal-500
						light: "#ccfbf1", // teal-100
						hover: "#0d9488", // teal-600
						dark: "#0f766e", // teal-700
					},
					secondary: {
						DEFAULT: "#f97316", // orange-500
						light: "#ffedd5", // orange-100
						hover: "#ea580c", // orange-600
						dark: "#c2410c", // orange-700
					},
					tertiary: {
						DEFAULT: "#eab308", // yellow-500
						light: "#fef9c3", // yellow-100
						hover: "#ca8a04", // yellow-600
						dark: "#a16207", // yellow-700
					},
				},
				// Abstract component uses different gradient (intentional)
				abstract: {
					from: "#10b981", // emerald-500
					via: "#f59e0b", // amber-500
					to: "#f97316", // orange-500
				},
			},
			fontFamily: {
				// Font tokens from modules/layout/fonts.ts
				sans: ["Red_Hat_Text", "system-ui", "-apple-system", "sans-serif"],
				mono: ["Red_Hat_Mono", "ui-monospace", "SFMono-Regular", "monospace"],
			},
			fontSize: {
				// Apple type ladder (display → fine print)
				"hero-display": [
					"clamp(2.25rem, 5vw, 3.5rem)",
					{
						lineHeight: "1.07",
						letterSpacing: "-0.02em",
						fontWeight: "600",
					},
				],
				"display-lg": [
					"2.5rem",
					{ lineHeight: "1.1", letterSpacing: "-0.01em", fontWeight: "600" },
				],
				"display-md": [
					"2.125rem",
					{ lineHeight: "1.2", letterSpacing: "-0.022em", fontWeight: "600" },
				],
				tagline: [
					"1.3125rem",
					{
						lineHeight: "1.19",
						letterSpacing: "0.231px",
						fontWeight: "600",
					},
				],
				lead: ["1.75rem", { lineHeight: "1.14", letterSpacing: "0.196px" }],
				body: ["1.0625rem", { lineHeight: "1.47", letterSpacing: "-0.374px" }],
				"body-strong": [
					"1.0625rem",
					{
						lineHeight: "1.24",
						letterSpacing: "-0.374px",
						fontWeight: "600",
					},
				],
				caption: ["0.875rem", { lineHeight: "1.43", letterSpacing: "-0.224px" }],
				"caption-strong": [
					"0.875rem",
					{
						lineHeight: "1.29",
						letterSpacing: "-0.224px",
						fontWeight: "600",
					},
				],
				"nav-link": [
					"0.75rem",
					{ lineHeight: "1", letterSpacing: "-0.12px" },
				],
				"fine-print": [
					"0.75rem",
					{ lineHeight: "1", letterSpacing: "-0.12px" },
				],
			},
			borderRadius: {
				// Apple radius grammar: utility / capsule / tile / pill
				utility: "8px",
				capsule: "11px",
				tile: "18px",
				pill: "9999px",
			},
			boxShadow: {
				// The only shadow in the system: product imagery on a surface.
				product: "rgba(0, 0, 0, 0.22) 3px 5px 30px 0",
			},
			spacing: {
				section: "80px",
			},
			maxWidth: {
				content: "980px",
				wide: "1440px",
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
} satisfies Config;
