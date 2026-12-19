import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
	pageExtensions: ["md", "mdx", "ts", "tsx"],
	output: "export",
	distDir: "docs",
	trailingSlash: true,
	images: {
		unoptimized: true,
	},
};

const withMDX = createMDX({
	options: {
		// Turbopack can't receive JavaScript functions from the config, so
		// plugins are referenced by name (they still resolve from node_modules).
		remarkPlugins: ["remark-math"],
		rehypePlugins: ["rehype-katex"],
	},
});

export default withMDX(nextConfig);
